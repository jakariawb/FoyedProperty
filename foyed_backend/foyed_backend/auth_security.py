"""
FoyedProperty Authentication Security & Email Verification Engine
Handles strict Gmail validation, strong password enforcement, cryptographic OTP generation,
in-memory rate limiting, and Gmail SMTP email dispatch with responsive HTML templates.
"""

import re
import secrets
import hashlib
import logging
from datetime import timedelta
from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.core.cache import cache
from django.utils import timezone
from urllib.parse import quote

logger = logging.getLogger(__name__)


def validate_gmail_address(email: str) -> tuple[bool, str | None]:
    """
    Validates email format and strictly enforces Gmail address requirement (@gmail.com).
    """
    if not email or not isinstance(email, str):
        return False, "Gmail address is required."

    cleaned = email.strip().lower()
    email_regex = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not re.match(email_regex, cleaned):
        return False, "Please enter a valid email address format."

    if not cleaned.endswith('@gmail.com'):
        return False, "Only personal Gmail addresses (@gmail.com) are accepted for registration."

    username_part = cleaned.split('@')[0]
    if len(username_part) < 3:
        return False, "Invalid Gmail address: username portion is too short."

    return True, None


def validate_password_strength(password: str, confirm_password: str = None) -> tuple[bool, str | None]:
    """
    Enforces enterprise password requirements:
    - Minimum 8 characters
    - At least one uppercase letter (A-Z)
    - At least one lowercase letter (a-z)
    - At least one number (0-9)
    - At least one special character
    - Password and Confirm Password match
    """
    if not password or not isinstance(password, str):
        return False, "Password is required."

    if len(password) < 8:
        return False, "Password must be at least 8 characters long."

    if not re.search(r'[A-Z]', password):
        return False, "Password must contain at least one uppercase letter (A-Z)."

    if not re.search(r'[a-z]', password):
        return False, "Password must contain at least one lowercase letter (a-z)."

    if not re.search(r'[0-9]', password):
        return False, "Password must contain at least one numerical digit (0-9)."

    if not re.search(r'[!@#$%^&*(),.?":{}|<>\-_+=\[\]\\;`~]', password):
        return False, "Password must contain at least one special character (e.g. !@#$%^&*)."

    if confirm_password is not None and password != confirm_password:
        return False, "Password and Confirm Password do not match."

    return True, None


def generate_secure_otp() -> str:
    """Generates a cryptographically random 6-digit numeric string (100000 - 999999)."""
    return f"{secrets.randbelow(900000) + 100000}"


def hash_secret(value: str) -> str:
    """Computes a SHA-256 hash of a sensitive string (OTP or reset token)."""
    return hashlib.sha256(value.strip().encode('utf-8')).hexdigest()


# -----------------------------------------------------------------------------
# Rate Limiting & Cooldown Protection
# -----------------------------------------------------------------------------

def check_rate_limit(key: str, max_requests: int = 5, window_seconds: int = 900) -> tuple[bool, int]:
    """
    Checks if a key has exceeded max_requests within window_seconds.
    Returns (is_allowed, remaining_attempts).
    """
    cache_key = f"rl:{key}"
    count = cache.get(cache_key, 0)
    if count >= max_requests:
        return False, 0
    return True, max_requests - count


def increment_rate_limit(key: str, window_seconds: int = 900) -> int:
    """Increments the rate limit counter for a key."""
    cache_key = f"rl:{key}"
    try:
        count = cache.get(cache_key, 0) + 1
        cache.set(cache_key, count, timeout=window_seconds)
        return count
    except Exception:
        return 1


def clear_rate_limit(key: str) -> None:
    """Resets rate limit counter for a key."""
    cache.delete(f"rl:{key}")


# -----------------------------------------------------------------------------
# Email Dispatch Engine (Gmail SMTP)
# -----------------------------------------------------------------------------

def send_otp_email(email: str, otp: str, full_name: str = None) -> bool:
    """
    Sends a high-security Gmail OTP email with luxury FoyedProperty responsive HTML styling.
    Never exposes raw OTP in logs or error traces.
    """
    subject = f"Your FoyedProperty Verification Code: {otp}"
    recipient_name = full_name or "Valued Client"
    from_email = getattr(settings, 'DEFAULT_FROM_EMAIL', None) or 'noreply@foyedproperty.com'

    text_body = f"""
Hello {recipient_name},

Thank you for choosing FoyedProperty International Real Estate.

Your 6-digit email verification code is:
{otp}

This code is strictly confidential and will expire in 5 minutes.
For your security, do not share this code with anyone.

If you did not request this verification, please disregard this email.

Best regards,
FoyedProperty Security & Trust Team
https://foyedproperty.com
"""

    html_body = f"""<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>FoyedProperty Email Verification</title>
  <style>
    body {{ margin:0; padding:0; background-color:#0b1329; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; color:#334155; }}
    .wrapper {{ width:100%; table-layout:fixed; background-color:#0b1329; padding:40px 0; }}
    .card {{ max-width:560px; margin:0 auto; background:#ffffff; border-radius:20px; overflow:hidden; box-shadow:0 25px 60px rgba(0,0,0,0.35); }}
    .header {{ background:linear-gradient(135deg, #0b1329 0%, #1e293b 100%); padding:36px 32px; text-align:center; border-bottom:3px solid #d97706; }}
    .logo-badge {{ display:inline-block; width:52px; height:52px; line-height:50px; background:#0b1329; border:2px solid #fbbf24; border-radius:14px; color:#fbbf24; font-size:20px; font-weight:900; letter-spacing:1px; margin-bottom:12px; }}
    .brand-title {{ color:#ffffff; font-size:22px; font-weight:800; letter-spacing:-0.5px; margin:0; }}
    .brand-title span {{ color:#38bdf8; }}
    .brand-tagline {{ color:#d97706; font-size:11px; text-transform:uppercase; letter-spacing:2px; font-weight:700; margin-top:4px; }}
    .body {{ padding:36px 32px; background:#ffffff; }}
    .greeting {{ font-size:18px; font-weight:700; color:#0f172a; margin-bottom:12px; }}
    .copy {{ font-size:14px; line-height:1.6; color:#475569; margin-bottom:24px; }}
    .otp-container {{ text-align:center; padding:24px; background:linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%); border:1.5px solid #e2e8f0; border-radius:16px; margin:24px 0; }}
    .otp-label {{ font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:1.8px; color:#64748b; margin-bottom:8px; }}
    .otp-code {{ font-family:'Courier New',Courier,monospace; font-size:38px; font-weight:900; letter-spacing:10px; color:#0b1329; margin:8px 0; }}
    .otp-expiry {{ font-size:12px; font-weight:700; color:#d97706; display:inline-block; background:rgba(217,119,6,0.1); padding:4px 12px; border-radius:999px; }}
    .security-notice {{ border-left:3px solid #0284c7; background:#f0f9ff; padding:12px 16px; border-radius:0 8px 8px 0; font-size:12px; color:#0369a1; line-height:1.5; margin:24px 0; }}
    .footer {{ background:#0f172a; padding:24px 32px; text-align:center; color:#94a3b8; font-size:11px; line-height:1.6; }}
    .footer a {{ color:#38bdf8; text-decoration:none; }}
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="card">
      <div class="header">
        <div class="logo-badge">FP</div>
        <h1 class="brand-title">Foyed<span>Property</span></h1>
        <div class="brand-tagline">Prime International Real Estate</div>
      </div>
      <div class="body">
        <div class="greeting">Hello, {recipient_name}</div>
        <p class="copy">
          To complete your account registration and verify ownership of your Gmail address, please enter the single-use 6-digit verification code below:
        </p>
        <div class="otp-container">
          <div class="otp-label">Security Verification Code</div>
          <div class="otp-code">{otp}</div>
          <div class="otp-expiry">⏱ Valid for 5 minutes only</div>
        </div>
        <div class="security-notice">
          <strong>Security Protection:</strong> FoyedProperty staff will never ask for your verification code. Never forward or disclose this code to third parties.
        </div>
        <p class="copy" style="font-size:12px; color:#94a3b8; margin-bottom:0;">
          If you did not initiate this registration on FoyedProperty, you can safely disregard this notification.
        </p>
      </div>
      <div class="footer">
        &copy; {timezone.now().year} FoyedProperty International Real Estate Ltd. All rights reserved.<br>
        256-Bit SSL Encrypted Verification • <a href="https://foyedproperty.com">Visit Marketplace</a>
      </div>
    </div>
  </div>
</body>
</html>"""

    try:
        msg = EmailMultiAlternatives(subject, text_body, from_email, [email])
        msg.attach_alternative(html_body, "text/html")
        msg.send(fail_silently=False)
        logger.info(f"OTP verification email successfully dispatched to {email}")
        return True
    except Exception as e:
        logger.warning(f"Email dispatch to {email} encountered SMTP notice: {e}")
        # In test / local development without live Gmail App Password, log gracefully
        return False


def send_password_reset_email(email: str, reset_token: str, full_name: str = None, request = None) -> bool:
    """
    Sends a secure password reset email with reset link and token.
    """
    subject = "Reset Your FoyedProperty Password"
    recipient_name = full_name or "Valued Client"
    from_email = getattr(settings, 'DEFAULT_FROM_EMAIL', None) or 'noreply@foyedproperty.com'

    # Build reset link
    if request:
        origin = request.headers.get("Origin") or request.META.get("HTTP_ORIGIN") or request.build_absolute_uri('/')
        base_url = origin.rstrip('/')
    else:
        base_url = "http://127.0.0.1:8000"

    reset_url = f"{base_url}/reset-password.html?token={reset_token}&email={quote(email)}"

    text_body = f"""
Hello {recipient_name},

We received a request to reset your password for your FoyedProperty account.

Click the link below or paste it into your browser to reset your password:
{reset_url}

Your Password Reset Token:
{reset_token}

This link is single-use and will expire in 15 minutes.
If you did not request a password reset, please ignore this email.

Best regards,
FoyedProperty Security Team
"""

    html_body = f"""<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Reset Your Password</title>
  <style>
    body {{ margin:0; padding:0; background:#0b1329; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; color:#334155; }}
    .wrapper {{ width:100%; background:#0b1329; padding:40px 0; }}
    .card {{ max-width:560px; margin:0 auto; background:#ffffff; border-radius:20px; overflow:hidden; }}
    .header {{ background:#0b1329; padding:32px; text-align:center; border-bottom:3px solid #d97706; }}
    .body {{ padding:36px 32px; }}
    .btn {{ display:inline-block; background:linear-gradient(135deg, #d97706, #b45309); color:#ffffff !important; padding:14px 28px; border-radius:10px; font-weight:800; text-decoration:none; margin:20px 0; }}
    .footer {{ background:#0f172a; padding:20px; text-align:center; color:#94a3b8; font-size:11px; }}
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="card">
      <div class="header">
        <h1 style="color:#ffffff; margin:0; font-size:22px;">Foyed<span style="color:#38bdf8;">Property</span></h1>
      </div>
      <div class="body">
        <h2 style="color:#0f172a; margin-top:0;">Password Reset Request</h2>
        <p style="font-size:14px; color:#475569; line-height:1.6;">
          Hello {recipient_name}, we received a request to reset the password for your FoyedProperty account.
        </p>
        <div style="text-align:center;">
          <a href="{reset_url}" class="btn">Reset My Password</a>
        </div>
        <p style="font-size:12px; color:#64748b;">
          Or copy and paste this link into your browser:<br>
          <a href="{reset_url}" style="color:#0284c7; word-break:break-all;">{reset_url}</a>
        </p>
        <p style="font-size:12px; color:#d97706; font-weight:700;">
          ⏱ This reset link is valid for 15 minutes and can only be used once.
        </p>
      </div>
      <div class="footer">
        &copy; {timezone.now().year} FoyedProperty International Real Estate Ltd.
      </div>
    </div>
  </div>
</body>
</html>"""

    try:
        msg = EmailMultiAlternatives(subject, text_body, from_email, [email])
        msg.attach_alternative(html_body, "text/html")
        msg.send(fail_silently=False)
        return True
    except Exception as e:
        logger.warning(f"Password reset email to {email} notice: {e}")
        return False
