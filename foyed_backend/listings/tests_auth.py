import json
from datetime import timedelta
from django.test import TestCase, Client
from django.contrib.auth.models import User
from django.utils import timezone
from listings.models import UserProfile, EmailOTP, PasswordResetToken
from foyed_backend.jwt_auth import decode_jwt_token
from foyed_backend.auth_security import hash_secret


class GmailOTPAuthenticationTests(TestCase):
    def setUp(self):
        self.client = Client()
        self.valid_gmail = "client.drake@gmail.com"
        self.valid_password = "SecurePassword123!"

    # 1. Registration with valid Gmail address
    def test_01_registration_with_valid_gmail(self):
        payload = {
            "full_name": "Jonathan Drake",
            "username": "jonathan_drake",
            "email": self.valid_gmail,
            "password": self.valid_password,
            "confirm_password": self.valid_password,
            "role": "buyer"
        }
        res = self.client.post("/api/auth/register/", data=json.dumps(payload), content_type="application/json")
        self.assertEqual(res.status_code, 201)
        data = res.json()
        self.assertTrue(data.get("success"))
        self.assertNotIn("otp", data)  # OTP must NEVER be exposed in response!

        # Account must be INACTIVE pending email verification
        user = User.objects.get(email=self.valid_gmail)
        self.assertFalse(user.is_active)
        self.assertFalse(user.profile.is_email_verified)

        # OTP record must exist and be hashed
        otp_record = EmailOTP.objects.filter(email=self.valid_gmail, is_used=False).first()
        self.assertIsNotNone(otp_record)
        self.assertEqual(len(otp_record.otp_hash), 64)  # SHA-256 hex length

    # 2. Registration with invalid email format
    def test_02_registration_with_invalid_email(self):
        payload = {
            "full_name": "Invalid Email",
            "username": "invalid_email_user",
            "email": "not-an-email",
            "password": self.valid_password,
            "confirm_password": self.valid_password
        }
        res = self.client.post("/api/auth/register/", data=json.dumps(payload), content_type="application/json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("valid email address", res.json().get("error", "").lower())

    # 3. Registration with non-Gmail address
    def test_03_registration_with_non_gmail_address(self):
        for bad_email in ["user@yahoo.com", "user@outlook.com", "user@company.org", "user@hotmail.com"]:
            payload = {
                "full_name": "Non Gmail",
                "username": f"user_{bad_email.split('@')[0]}",
                "email": bad_email,
                "password": self.valid_password,
                "confirm_password": self.valid_password
            }
            res = self.client.post("/api/auth/register/", data=json.dumps(payload), content_type="application/json")
            self.assertEqual(res.status_code, 400)
            self.assertIn("gmail", res.json().get("error", "").lower())

    # 4. Registration with weak passwords
    def test_04_registration_with_weak_passwords(self):
        weak_passwords = [
            ("short1!", "at least 8 characters"),
            ("nouppercase123!", "uppercase"),
            ("NOLOWERCASE123!", "lowercase"),
            ("NoNumberSpecial!", "numerical digit"),
            ("NoSpecial123456", "special character"),
        ]
        for pwd, err_keyword in weak_passwords:
            payload = {
                "full_name": "Weak Pass User",
                "username": f"user_weak_{pwd[:4]}",
                "email": f"weak_{pwd[:4]}@gmail.com",
                "password": pwd,
                "confirm_password": pwd
            }
            res = self.client.post("/api/auth/register/", data=json.dumps(payload), content_type="application/json")
            self.assertEqual(res.status_code, 400)
            self.assertIn(err_keyword.lower(), res.json().get("error", "").lower())

    # 5. Registration password mismatch
    def test_05_registration_password_mismatch(self):
        payload = {
            "full_name": "Mismatch User",
            "username": "mismatch_user",
            "email": "mismatch@gmail.com",
            "password": self.valid_password,
            "confirm_password": "DifferentPassword123!"
        }
        res = self.client.post("/api/auth/register/", data=json.dumps(payload), content_type="application/json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("match", res.json().get("error", "").lower())

    # 6. OTP Verification: Incorrect OTP attempts
    def test_06_otp_verification_incorrect_attempts(self):
        # Register user
        reg_payload = {
            "full_name": "Test User",
            "username": "test_user_otp",
            "email": "test.otp@gmail.com",
            "password": self.valid_password,
            "confirm_password": self.valid_password
        }
        self.client.post("/api/auth/register/", data=json.dumps(reg_payload), content_type="application/json")

        # Submit wrong OTP
        verify_payload = {
            "email": "test.otp@gmail.com",
            "otp": "000000"
        }
        res = self.client.post("/api/auth/verify-email/", data=json.dumps(verify_payload), content_type="application/json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("incorrect", res.json().get("error", "").lower())

        # Attempt count should increment
        otp_rec = EmailOTP.objects.filter(email="test.otp@gmail.com").first()
        self.assertEqual(otp_rec.attempts, 1)

    # 7. OTP Verification: Exceeded maximum attempts
    def test_07_otp_verification_exceeded_attempts(self):
        user = User.objects.create_user(username="exceed_user", email="exceed@gmail.com", password=self.valid_password, is_active=False)
        otp = "654321"
        EmailOTP.objects.create(
            user=user,
            email="exceed@gmail.com",
            otp_hash=hash_secret(otp),
            attempts=5,  # Already reached max
            expires_at=timezone.now() + timedelta(minutes=5)
        )
        res = self.client.post("/api/auth/verify-email/", data=json.dumps({"email": "exceed@gmail.com", "otp": otp}), content_type="application/json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("maximum verification attempts exceeded", res.json().get("error", "").lower())

    # 8. OTP Verification: Expired OTP
    def test_08_otp_verification_expired(self):
        user = User.objects.create_user(username="expired_user", email="expired@gmail.com", password=self.valid_password, is_active=False)
        otp = "777888"
        EmailOTP.objects.create(
            user=user,
            email="expired@gmail.com",
            otp_hash=hash_secret(otp),
            expires_at=timezone.now() - timedelta(minutes=1)  # Expired
        )
        res = self.client.post("/api/auth/verify-email/", data=json.dumps({"email": "expired@gmail.com", "otp": otp}), content_type="application/json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("expired", res.json().get("error", "").lower())

    # 9. Successful OTP verification activates account and returns JWT tokens
    def test_09_successful_otp_verification(self):
        user = User.objects.create_user(username="success_user", email="success@gmail.com", password=self.valid_password, is_active=False)
        UserProfile.objects.create(user=user, role="buyer", is_email_verified=False)
        otp = "123456"
        EmailOTP.objects.create(
            user=user,
            email="success@gmail.com",
            otp_hash=hash_secret(otp),
            expires_at=timezone.now() + timedelta(minutes=5)
        )

        res = self.client.post("/api/auth/verify-email/", data=json.dumps({"email": "success@gmail.com", "otp": otp}), content_type="application/json")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data.get("message"), "Your email has been successfully verified. Your account is now active.")
        self.assertIn("access_token", data)
        self.assertIn("refresh_token", data)

        # Validate JWT Access Token
        payload = decode_jwt_token(data["access_token"], verify_type="access")
        self.assertIsNotNone(payload)
        self.assertEqual(payload["username"], "success_user")

        # Database state: user active and email verified
        user.refresh_from_db()
        self.assertTrue(user.is_active)
        self.assertTrue(user.profile.is_email_verified)

        # OTP is now marked as used (cannot be reused)
        reused_res = self.client.post("/api/auth/verify-email/", data=json.dumps({"email": "success@gmail.com", "otp": otp}), content_type="application/json")
        self.assertEqual(reused_res.status_code, 400)

    # 10. Resend OTP cooldown (60 seconds)
    def test_10_resend_otp_cooldown(self):
        user = User.objects.create_user(username="resend_user", email="resend@gmail.com", password=self.valid_password, is_active=False)
        UserProfile.objects.create(user=user, role="buyer", is_email_verified=False)

        # First OTP created just now
        EmailOTP.objects.create(
            user=user,
            email="resend@gmail.com",
            otp_hash=hash_secret("111222"),
            expires_at=timezone.now() + timedelta(minutes=5)
        )

        # Immediate resend should trigger 429 Cooldown
        res = self.client.post("/api/auth/resend-otp/", data=json.dumps({"email": "resend@gmail.com"}), content_type="application/json")
        self.assertEqual(res.status_code, 429)
        self.assertIn("cooldown_seconds", res.json())

    # 11. Login rejection before email verification
    def test_11_login_rejected_before_verification(self):
        user = User.objects.create_user(username="unverified_login", email="unverified.login@gmail.com", password=self.valid_password, is_active=False)
        UserProfile.objects.create(user=user, role="buyer", is_email_verified=False)

        res = self.client.post("/api/auth/login/", data=json.dumps({"email": "unverified.login@gmail.com", "password": self.valid_password}), content_type="application/json")
        self.assertEqual(res.status_code, 403)
        self.assertTrue(res.json().get("requires_verification"))
        self.assertIn("verify your gmail address", res.json().get("error", "").lower())

    # 12. Login success after verification with JWT tokens
    def test_12_login_success_after_verification(self):
        user = User.objects.create_user(username="verified_login", email="verified.login@gmail.com", password=self.valid_password, is_active=True)
        UserProfile.objects.create(user=user, role="buyer", is_email_verified=True)

        res = self.client.post("/api/auth/login/", data=json.dumps({"email": "verified.login@gmail.com", "password": self.valid_password}), content_type="application/json")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data.get("success"))
        self.assertIn("access_token", data)
        self.assertIn("refresh_token", data)

    # 13. Login rejection on incorrect password
    def test_13_login_incorrect_password(self):
        user = User.objects.create_user(username="wrong_pwd_user", email="wrong.pwd@gmail.com", password=self.valid_password, is_active=True)
        UserProfile.objects.create(user=user, role="buyer", is_email_verified=True)

        res = self.client.post("/api/auth/login/", data=json.dumps({"email": "wrong.pwd@gmail.com", "password": "WrongPassword999!"}), content_type="application/json")
        self.assertEqual(res.status_code, 401)

    # 14. Forgot password & Password reset workflow
    def test_14_forgot_and_reset_password(self):
        user = User.objects.create_user(username="reset_flow_user", email="reset.flow@gmail.com", password=self.valid_password, is_active=True)
        UserProfile.objects.create(user=user, role="buyer", is_email_verified=True)

        # 14a. Request forgot password
        forgot_res = self.client.post("/api/auth/forgot-password/", data=json.dumps({"email": "reset.flow@gmail.com"}), content_type="application/json")
        self.assertEqual(forgot_res.status_code, 200)
        self.assertIn("password reset link has been sent", forgot_res.json().get("message", "").lower())

        # Reset token must exist in database
        token_record = PasswordResetToken.objects.filter(user=user, is_used=False).first()
        self.assertIsNotNone(token_record)

        # 14b. Manually create known token for reset test
        raw_test_token = "secure-random-test-token-12345"
        PasswordResetToken.objects.create(
            user=user,
            token_hash=hash_secret(raw_test_token),
            expires_at=timezone.now() + timedelta(minutes=15)
        )

        new_password = "BrandNewPassword2026!"
        reset_res = self.client.post("/api/auth/reset-password/", data=json.dumps({
            "token": raw_test_token,
            "new_password": new_password,
            "confirm_password": new_password
        }), content_type="application/json")
        self.assertEqual(reset_res.status_code, 200)

        # User can now login with new password
        login_res = self.client.post("/api/auth/login/", data=json.dumps({"email": "reset.flow@gmail.com", "password": new_password}), content_type="application/json")
        self.assertEqual(login_res.status_code, 200)

        # Old password must fail
        old_login_res = self.client.post("/api/auth/login/", data=json.dumps({"email": "reset.flow@gmail.com", "password": self.valid_password}), content_type="application/json")
        self.assertEqual(old_login_res.status_code, 401)
