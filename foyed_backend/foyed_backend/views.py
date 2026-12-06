import json
import re
import secrets
import hmac
from datetime import timedelta
from pathlib import Path
from django.shortcuts import render
from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.utils import timezone

from listings.models import Property, PropertyInquiry, UserProfile, EmailOTP, PasswordResetToken
from consultancy.models import ConsultationRequest, ConsultancyService
from professionals.models import Professional, ProfessionalApplication
from knowledge.models import Article
from .jwt_auth import generate_tokens_for_user, decode_jwt_token, create_jwt_token
from .auth_security import (
    validate_gmail_address,
    validate_password_strength,
    generate_secure_otp,
    hash_secret,
    check_rate_limit,
    increment_rate_limit,
    clear_rate_limit,
    send_otp_email,
    send_password_reset_email,
)

def get_client_ip(request):
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        return x_forwarded_for.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR') or '127.0.0.1'

def dashboard_stats(request):
    """
    GET /api/dashboard/stats/
    Comprehensive operational metrics for the FoyedProperty Admin Control Center
    """
    today = timezone.now().date()

    total_properties = Property.objects.count()
    pending_properties = Property.objects.filter(status='pending').count()
    active_properties = Property.objects.filter(status='active').count()
    trophy_properties = Property.objects.filter(badge_type='trophy').count()

    total_inquiries = PropertyInquiry.objects.count()
    pending_inquiries = PropertyInquiry.objects.filter(status__in=['pending', 'new']).count()
    today_inquiries = PropertyInquiry.objects.filter(created_at__date=today).count()
    confirmed_showings = PropertyInquiry.objects.filter(status='confirmed').count()

    total_consultations = ConsultationRequest.objects.count()
    pending_consultations = ConsultationRequest.objects.filter(status__in=['new', 'reviewing']).count()
    scheduled_consultations = ConsultationRequest.objects.filter(status='scheduled').count()

    total_specialists = Professional.objects.count()
    pending_applications = ProfessionalApplication.objects.filter(status='pending').count()

    total_articles = Article.objects.count()
    published_articles = Article.objects.filter(status='published').count()
    draft_articles = Article.objects.filter(status='draft').count()

    return JsonResponse({
        'status': 'online',
        'timestamp': timezone.now().isoformat(),
        'properties': {
            'total': total_properties,
            'active': active_properties,
            'pending_moderation': pending_properties,
            'exclusive_trophy': trophy_properties,
        },
        'appointments_and_showings': {
            'total_tour_inquiries': total_inquiries,
            'pending_review': pending_inquiries,
            'today_new': today_inquiries,
            'confirmed_showings': confirmed_showings,
            'total_consultations': total_consultations,
            'pending_consultations': pending_consultations,
            'scheduled_consultations': scheduled_consultations,
        },
        'professional_network': {
            'enrolled_specialists': total_specialists,
            'pending_credential_audits': pending_applications,
        },
        'knowledge_cms': {
            'total_articles': total_articles,
            'published': published_articles,
            'drafts': draft_articles,
        }
    })


@csrf_exempt
def auth_register(request):
    """
    POST /api/auth/register/
    Registers a new user pending Gmail OTP verification.
    Accepts ONLY Gmail addresses (@gmail.com).
    Enforces strong password rules and account remains inactive until OTP is verified.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed. Use POST.'}, status=405)

    try:
        data = json.loads(request.body.decode('utf-8')) if request.body else request.POST.dict()
    except Exception:
        data = request.POST.dict()

    # Rate limiting on registration attempts by IP
    client_ip = get_client_ip(request)
    allowed, remaining = check_rate_limit(f"reg_ip:{client_ip}", max_requests=10, window_seconds=900)
    if not allowed:
        return JsonResponse({'error': 'Too many registration attempts. Please try again after 15 minutes.'}, status=429)

    full_name = (data.get('full_name') or data.get('name') or '').strip()
    first_name = (data.get('first_name') or '').strip()
    last_name = (data.get('last_name') or '').strip()

    if not full_name and (first_name or last_name):
        full_name = f"{first_name} {last_name}".strip()
    elif full_name and not (first_name or last_name):
        parts = full_name.split(maxsplit=1)
        first_name = parts[0]
        last_name = parts[1] if len(parts) > 1 else ''

    username = (data.get('username') or '').strip()
    email = (data.get('email') or '').strip()
    password = data.get('password') or ''
    confirm_password = data.get('confirm_password') or data.get('password_confirm') or password
    role = data.get('role', 'buyer')
    if role in ['consultant', 'specialist']:
        role = 'agent'

    # 1. Required fields validation
    if not full_name:
        return JsonResponse({'error': 'Full Name is required.'}, status=400)
    if not username:
        return JsonResponse({'error': 'Username is required.'}, status=400)
    if not email:
        return JsonResponse({'error': 'Gmail address is required.'}, status=400)
    if not password:
        return JsonResponse({'error': 'Password is required.'}, status=400)

    # 2. Strict Gmail Address Validation (@gmail.com only)
    is_valid_gmail, gmail_err = validate_gmail_address(email)
    if not is_valid_gmail:
        return JsonResponse({'error': gmail_err}, status=400)

    # 3. Username format and length
    if not re.match(r'^[a-zA-Z0-9_.-]{3,30}$', username):
        return JsonResponse({'error': 'Username must be between 3 and 30 characters and contain only letters, numbers, dots, and underscores.'}, status=400)

    # 4. Password Strength Validation & Confirmation
    is_valid_pwd, pwd_err = validate_password_strength(password, confirm_password)
    if not is_valid_pwd:
        return JsonResponse({'error': pwd_err}, status=400)

    email_lower = email.lower()

    # 5. Check if user already exists
    existing_user_email = User.objects.filter(email__iexact=email_lower).first()
    if existing_user_email:
        profile = getattr(existing_user_email, 'profile', None)
        if existing_user_email.is_active and getattr(profile, 'is_email_verified', False):
            return JsonResponse({'error': 'This Gmail address is already registered and verified. Please sign in.'}, status=400)
        else:
            # Re-use existing unverified user record rather than throwing error
            user = existing_user_email
            user.username = username
            user.first_name = first_name
            user.last_name = last_name
            user.set_password(password)
            user.is_active = False
            user.save()
    else:
        # Check username uniqueness against active verified accounts
        if User.objects.filter(username__iexact=username).exists():
            return JsonResponse({'error': 'Username is already taken. Please choose another username.'}, status=400)

        # Create user with is_active = False (Pending email verification)
        user = User.objects.create_user(
            username=username,
            email=email_lower,
            password=password,
            first_name=first_name,
            last_name=last_name
        )
        user.is_active = False
        user.save()

    # Create or update profile
    profile, _ = UserProfile.objects.get_or_create(
        user=user,
        defaults={'role': role, 'is_email_verified': False}
    )
    profile.role = role
    profile.is_email_verified = False
    profile.phone = data.get('phone', profile.phone or '')
    profile.company_name = data.get('company_name', profile.company_name or '')
    profile.license_number = data.get('license_number', profile.license_number or '')
    profile.save()

    # 6. Invalidate previous unused OTPs for this email
    EmailOTP.objects.filter(email__iexact=email_lower, is_used=False).update(is_used=True)

    # 7. Generate cryptographically secure 6-digit OTP
    otp = generate_secure_otp()
    otp_hash = hash_secret(otp)
    expires_at = timezone.now() + timedelta(minutes=5)

    EmailOTP.objects.create(
        user=user,
        email=email_lower,
        otp_hash=otp_hash,
        expires_at=expires_at
    )

    # 8. Dispatch OTP to Gmail via SMTP
    send_otp_email(email_lower, otp, full_name=full_name)

    increment_rate_limit(f"reg_ip:{client_ip}", window_seconds=900)

    # Note: OTP is NEVER exposed in the API response or logs
    return JsonResponse({
        'success': True,
        'message': 'Registration initiated. A 6-digit verification code has been sent to your Gmail address.',
        'email': email_lower,
        'expires_in_seconds': 300,
        'cooldown_seconds': 60
    }, status=201)


@csrf_exempt
def auth_verify_email(request):
    """
    POST /api/auth/verify-email/
    Verifies the 6-digit Gmail OTP, enforces expiration (5 min) and max attempts (5).
    Upon successful validation, activates the user account and returns JWT tokens.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed. Use POST.'}, status=405)

    try:
        data = json.loads(request.body.decode('utf-8')) if request.body else request.POST.dict()
    except Exception:
        data = request.POST.dict()

    email = (data.get('email') or '').strip().lower()
    otp = (data.get('otp') or data.get('code') or '').strip()

    if not email or not otp:
        return JsonResponse({'error': 'Gmail address and 6-digit verification code are required.'}, status=400)

    # Rate limiting on OTP verification attempts per IP
    client_ip = get_client_ip(request)
    allowed, remaining = check_rate_limit(f"otp_ip:{client_ip}", max_requests=25, window_seconds=300)
    if not allowed:
        return JsonResponse({'error': 'Too many verification attempts. Please wait 5 minutes.'}, status=429)

    # Retrieve the latest active OTP for this email
    otp_record = EmailOTP.objects.filter(email__iexact=email, is_used=False).order_by('-created_at').first()

    if not otp_record:
        return JsonResponse({'error': 'No active verification code found for this Gmail address. Please request a new OTP.'}, status=400)

    # Check expiration (5 minutes)
    if otp_record.is_expired():
        return JsonResponse({'error': 'This verification code has expired (valid for 5 minutes). Please request a new code.'}, status=400)

    # Check attempt limit (5 attempts max)
    if otp_record.attempts >= otp_record.max_attempts:
        return JsonResponse({'error': 'Maximum verification attempts exceeded. For security, this OTP is now invalid. Please request a new code.'}, status=400)

    # Verify submitted OTP against stored SHA-256 hash
    submitted_hash = hash_secret(otp)
    if not hmac.compare_digest(submitted_hash, otp_record.otp_hash):
        otp_record.attempts += 1
        otp_record.save()
        remaining_attempts = max(0, otp_record.max_attempts - otp_record.attempts)
        if remaining_attempts == 0:
            return JsonResponse({'error': 'Incorrect code. Maximum attempts exceeded. Please request a new OTP.', 'remaining_attempts': 0}, status=400)
        return JsonResponse({
            'error': f'Incorrect verification code. You have {remaining_attempts} attempt(s) remaining.',
            'remaining_attempts': remaining_attempts
        }, status=400)

    # Mark OTP as used (single-use enforcement)
    otp_record.is_used = True
    otp_record.save()

    # Activate user account
    user = otp_record.user or User.objects.filter(email__iexact=email).first()
    if not user:
        return JsonResponse({'error': 'User account associated with this email could not be found.'}, status=404)

    user.is_active = True
    user.save()

    profile, _ = UserProfile.objects.get_or_create(user=user, defaults={'role': 'buyer'})
    profile.is_email_verified = True
    profile.save()

    # Clear rate limits
    clear_rate_limit(f"otp_ip:{client_ip}")

    # Log in session
    try:
        login(request, user)
    except Exception:
        pass

    # Generate standard JWT Access and Refresh Tokens
    tokens = generate_tokens_for_user(user)

    return JsonResponse({
        'success': True,
        'message': 'Your email has been successfully verified. Your account is now active.',
        'access_token': tokens['access_token'],
        'refresh_token': tokens['refresh_token'],
        'token_type': tokens['token_type'],
        'expires_in': tokens['expires_in'],
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'full_name': f"{user.first_name} {user.last_name}".strip() or user.username,
            'role': profile.role,
            'role_display': profile.get_role_display(),
            'is_staff': user.is_staff,
            'is_superuser': user.is_superuser,
            'is_email_verified': True
        }
    })


@csrf_exempt
def auth_resend_otp(request):
    """
    POST /api/auth/resend-otp/
    Issues a fresh 6-digit OTP with a strict 60-second cooldown between requests.
    Invalidates any previous OTP for the Gmail address.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed. Use POST.'}, status=405)

    try:
        data = json.loads(request.body.decode('utf-8')) if request.body else request.POST.dict()
    except Exception:
        data = request.POST.dict()

    email = (data.get('email') or '').strip().lower()
    if not email:
        return JsonResponse({'error': 'Gmail address is required.'}, status=400)

    is_valid_gmail, gmail_err = validate_gmail_address(email)
    if not is_valid_gmail:
        return JsonResponse({'error': gmail_err}, status=400)

    # Hourly rate limiting: Max 6 resends per hour per email
    allowed, remaining = check_rate_limit(f"resend_hourly:{email}", max_requests=6, window_seconds=3600)
    if not allowed:
        return JsonResponse({'error': 'Too many OTP requests for this address. Please wait an hour before trying again.'}, status=429)

    # Strict 60-second cooldown enforcement between resends
    latest_otp = EmailOTP.objects.filter(email__iexact=email).order_by('-created_at').first()
    if latest_otp:
        elapsed_seconds = (timezone.now() - latest_otp.created_at).total_seconds()
        if elapsed_seconds < 60:
            cooldown_left = int(60 - elapsed_seconds)
            return JsonResponse({
                'error': f'Please wait {cooldown_left} seconds before requesting a new code.',
                'cooldown_seconds': cooldown_left
            }, status=429)

    user = User.objects.filter(email__iexact=email).first()
    if user and user.is_active and getattr(getattr(user, 'profile', None), 'is_email_verified', False):
        return JsonResponse({'error': 'This Gmail address is already verified and active. Please sign in directly.'}, status=400)

    # Invalidate previous unused OTPs
    EmailOTP.objects.filter(email__iexact=email, is_used=False).update(is_used=True)

    # Generate new OTP
    otp = generate_secure_otp()
    otp_hash = hash_secret(otp)
    expires_at = timezone.now() + timedelta(minutes=5)

    EmailOTP.objects.create(
        user=user,
        email=email,
        otp_hash=otp_hash,
        expires_at=expires_at
    )

    increment_rate_limit(f"resend_hourly:{email}", window_seconds=3600)

    # Dispatch to Gmail
    full_name = f"{user.first_name} {user.last_name}".strip() if user else None
    send_otp_email(email, otp, full_name=full_name)

    return JsonResponse({
        'success': True,
        'message': 'A new 6-digit verification code has been sent to your Gmail address.',
        'email': email,
        'cooldown_seconds': 60,
        'expires_in_seconds': 300
    })


@csrf_exempt
def auth_login(request):
    """
    POST /api/auth/login/
    Authenticates verified users via email or username.
    Rejects unverified accounts with 403 status and verification guidance.
    Issues JWT Access & Refresh tokens.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed. Use POST.'}, status=405)

    try:
        data = json.loads(request.body.decode('utf-8')) if request.body else request.POST.dict()
    except Exception:
        data = request.POST.dict()

    identifier = (data.get('email') or data.get('username') or '').strip()
    password = data.get('password') or ''

    if not identifier or not password:
        return JsonResponse({'error': 'Gmail address/username and password are required.'}, status=400)

    # IP rate limiting on login attempts
    client_ip = get_client_ip(request)
    allowed, remaining = check_rate_limit(f"login_ip:{client_ip}", max_requests=12, window_seconds=900)
    if not allowed:
        return JsonResponse({'error': 'Too many failed login attempts. Please try again after 15 minutes.'}, status=429)

    # Find user candidate by email or username
    user_candidate = User.objects.filter(email__iexact=identifier).first() or User.objects.filter(username__iexact=identifier).first()

    if not user_candidate or not user_candidate.check_password(password):
        increment_rate_limit(f"login_ip:{client_ip}", window_seconds=900)
        return JsonResponse({'error': 'Invalid email/username or password.'}, status=401)

    profile, _ = UserProfile.objects.get_or_create(
        user=user_candidate,
        defaults={'role': 'admin' if user_candidate.is_superuser else ('moderator' if user_candidate.is_staff else 'buyer')}
    )

    # Enforce active and verified status:
    # 1. Staff and superusers (Admin Panel) maintain existing access
    # 2. Regular users must be email verified and active
    if not user_candidate.is_superuser and not user_candidate.is_staff:
        if not user_candidate.is_active or not getattr(profile, 'is_email_verified', False):
            return JsonResponse({
                'error': 'Please verify your Gmail address before logging in.',
                'requires_verification': True,
                'email': user_candidate.email
            }, status=403)

    if not user_candidate.is_active:
        return JsonResponse({'error': 'This account has been deactivated or blocked by an administrator.'}, status=403)

    # Login successful
    clear_rate_limit(f"login_ip:{client_ip}")

    try:
        login(request, user_candidate)
    except Exception:
        pass

    tokens = generate_tokens_for_user(user_candidate)

    return JsonResponse({
        'success': True,
        'message': f'Welcome back, {user_candidate.first_name or user_candidate.username}!',
        'access_token': tokens['access_token'],
        'refresh_token': tokens['refresh_token'],
        'token_type': tokens['token_type'],
        'expires_in': tokens['expires_in'],
        'user': {
            'id': user_candidate.id,
            'username': user_candidate.username,
            'email': user_candidate.email,
            'full_name': f"{user_candidate.first_name} {user_candidate.last_name}".strip() or user_candidate.username,
            'role': profile.role,
            'role_display': profile.get_role_display(),
            'is_staff': user_candidate.is_staff,
            'is_superuser': user_candidate.is_superuser,
            'is_email_verified': getattr(profile, 'is_email_verified', True)
        }
    })


@csrf_exempt
def auth_forgot_password(request):
    """
    POST /api/auth/forgot-password/
    Issues a single-use, 15-minute password reset token sent to the user's Gmail.
    Does not reveal whether an email is registered to prevent user enumeration.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed. Use POST.'}, status=405)

    try:
        data = json.loads(request.body.decode('utf-8')) if request.body else request.POST.dict()
    except Exception:
        data = request.POST.dict()

    email = (data.get('email') or '').strip().lower()
    if not email:
        return JsonResponse({'error': 'Gmail address is required.'}, status=400)

    is_valid_gmail, gmail_err = validate_gmail_address(email)
    if not is_valid_gmail:
        return JsonResponse({'error': gmail_err}, status=400)

    # Rate limiting on forgot password requests
    client_ip = get_client_ip(request)
    allowed, remaining = check_rate_limit(f"forgot_ip:{client_ip}", max_requests=6, window_seconds=900)
    if not allowed:
        return JsonResponse({'error': 'Too many requests. Please wait 15 minutes before requesting another reset link.'}, status=429)

    user = User.objects.filter(email__iexact=email, is_active=True).first()
    if user:
        # Invalidate previous unused reset tokens
        PasswordResetToken.objects.filter(user=user, is_used=False).update(is_used=True)

        # Generate secure random reset token
        raw_token = secrets.token_urlsafe(32)
        token_hash = hash_secret(raw_token)
        expires_at = timezone.now() + timedelta(minutes=15)

        PasswordResetToken.objects.create(
            user=user,
            token_hash=token_hash,
            expires_at=expires_at
        )

        send_password_reset_email(email, raw_token, full_name=user.first_name, request=request)

    increment_rate_limit(f"forgot_ip:{client_ip}", window_seconds=900)

    # Always return identical generic message (Requirement 8)
    return JsonResponse({
        'success': True,
        'message': 'If this Gmail address is registered with an active account, a password reset link has been sent to your email.'
    })


@csrf_exempt
def auth_reset_password(request):
    """
    POST /api/auth/reset-password/
    Validates single-use reset token, enforces expiration, validates password strength,
    and updates password securely.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed. Use POST.'}, status=405)

    try:
        data = json.loads(request.body.decode('utf-8')) if request.body else request.POST.dict()
    except Exception:
        data = request.POST.dict()

    token = (data.get('token') or data.get('reset_token') or '').strip()
    new_password = data.get('new_password') or data.get('password') or ''
    confirm_password = data.get('confirm_password') or data.get('password_confirm') or ''

    if not token:
        return JsonResponse({'error': 'Password reset token is required.'}, status=400)
    if not new_password:
        return JsonResponse({'error': 'New password is required.'}, status=400)

    # Validate new password strength & confirmation
    is_valid_pwd, pwd_err = validate_password_strength(new_password, confirm_password)
    if not is_valid_pwd:
        return JsonResponse({'error': pwd_err}, status=400)

    # Hash submitted token to locate record
    token_hash = hash_secret(token)
    reset_record = PasswordResetToken.objects.filter(token_hash=token_hash, is_used=False).first()

    if not reset_record:
        return JsonResponse({'error': 'Invalid or already used password reset token. Please request a new link.'}, status=400)

    if reset_record.is_expired():
        return JsonResponse({'error': 'This password reset link has expired (valid for 15 minutes). Please request a new link.'}, status=400)

    # Update password securely using Django's secure hashing (PBKDF2-SHA256)
    user = reset_record.user
    user.set_password(new_password)
    user.save()

    # Mark token used & invalidate all other tokens for this user
    reset_record.is_used = True
    reset_record.save()
    PasswordResetToken.objects.filter(user=user, is_used=False).update(is_used=True)

    return JsonResponse({
        'success': True,
        'message': 'Password has been reset successfully. You can now log in with your new password.'
    })


@csrf_exempt
def auth_refresh_token(request):
    """
    POST /api/auth/refresh/
    Exchanges a valid JWT Refresh Token for a fresh Access Token.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed. Use POST.'}, status=405)

    try:
        data = json.loads(request.body.decode('utf-8')) if request.body else request.POST.dict()
    except Exception:
        data = request.POST.dict()

    refresh_token = (data.get('refresh_token') or '').strip()
    if not refresh_token:
        return JsonResponse({'error': 'Refresh token is required.'}, status=400)

    payload = decode_jwt_token(refresh_token, verify_type='refresh')
    if not payload:
        return JsonResponse({'error': 'Invalid or expired refresh token.'}, status=401)

    user_id = payload.get('user_id')
    try:
        user = User.objects.get(id=user_id, is_active=True)
    except User.DoesNotExist:
        return JsonResponse({'error': 'User account not found or inactive.'}, status=401)

    tokens = generate_tokens_for_user(user)

    return JsonResponse({
        'success': True,
        'access_token': tokens['access_token'],
        'token_type': tokens['token_type'],
        'expires_in': tokens['expires_in']
    })


def auth_me(request):
    """
    GET /api/auth/me/
    Returns current authenticated user identity and RBAC permissions.
    Supports both SessionAuthentication and JWT Bearer token authentication.
    """
    user = request.user
    if not user or not user.is_authenticated:
        # Check Authorization Bearer header directly if request.user was not populated by DRF middleware
        auth_header = request.headers.get('Authorization') or request.META.get('HTTP_AUTHORIZATION')
        if auth_header and auth_header.strip().lower().startswith(('bearer ', 'jwt ')):
            raw_token = auth_header.strip().split()[1]
            payload = decode_jwt_token(raw_token, verify_type='access')
            if payload and payload.get('user_id'):
                try:
                    user = User.objects.get(id=payload['user_id'], is_active=True)
                except User.DoesNotExist:
                    user = None

    if not user or not user.is_authenticated:
        return JsonResponse({'authenticated': False}, status=401)

    profile, _ = UserProfile.objects.get_or_create(
        user=user,
        defaults={'role': 'admin' if user.is_superuser else ('moderator' if user.is_staff else 'buyer')}
    )

    return JsonResponse({
        'authenticated': True,
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'full_name': f"{user.first_name} {user.last_name}".strip() or user.username,
            'role': profile.role,
            'role_display': profile.get_role_display(),
            'phone': profile.phone,
            'company_name': profile.company_name,
            'is_staff': user.is_staff,
            'is_superuser': user.is_superuser,
            'is_email_verified': getattr(profile, 'is_email_verified', True)
        }
    })


@csrf_exempt
def auth_logout(request):
    """
    POST /api/auth/logout/
    Logs out the session. Client should discard stored JWT tokens.
    """
    logout(request)
    return JsonResponse({
        'success': True,
        'message': 'Logged out successfully.'
    })


def serialize_user(user):
    profile, _ = UserProfile.objects.get_or_create(
        user=user,
        defaults={'role': 'admin' if user.is_superuser else ('moderator' if user.is_staff else 'buyer')}
    )
    full_name = f"{user.first_name} {user.last_name}".strip() or user.username
    return {
        'id': user.id,
        'pk': user.id,
        'username': user.username,
        'email': user.email,
        'first_name': user.first_name,
        'last_name': user.last_name,
        'name': full_name,
        'fullName': full_name,
        'is_active': user.is_active,
        'isActive': user.is_active,
        'is_staff': user.is_staff,
        'is_superuser': user.is_superuser,
        'role': profile.role,
        'role_display': profile.get_role_display(),
        'phone': profile.phone,
        'company_name': profile.company_name,
        'license_number': profile.license_number,
        'agent_rating': float(profile.agent_rating) if hasattr(profile, 'agent_rating') else 5.0,
        'agent_review_count': profile.agent_review_count if hasattr(profile, 'agent_review_count') else 0,
        'avatar_url': profile.avatar_url or f"https://ui-avatars.com/api/?name={user.username}&background=0b1329&color=d97706",
        'date_joined': user.date_joined.isoformat() if user.date_joined else None,
        'last_login': user.last_login.isoformat() if user.last_login else None,
    }


@csrf_exempt
def user_list_create(request):
    """
    GET /api/users/ - List users (supports ?role=, ?search=, ?is_active=)
    POST /api/users/ - Add new user
    """
    if request.method == 'POST':
        try:
            data = json.loads(request.body.decode('utf-8')) if request.body else request.POST.dict()
        except Exception:
            data = request.POST.dict()

        username = data.get('username')
        email = data.get('email')
        password = data.get('password') or 'DefaultPass123!'
        role = data.get('role', 'buyer')

        if not username or not email:
            return JsonResponse({'error': 'Username and email are required.'}, status=400)

        if User.objects.filter(username=username).exists():
            return JsonResponse({'error': f'Username "{username}" is already taken.'}, status=400)

        if User.objects.filter(email=email).exists():
            return JsonResponse({'error': f'Email "{email}" is already registered.'}, status=400)

        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            first_name=data.get('first_name', ''),
            last_name=data.get('last_name', ''),
            is_active=bool(data.get('is_active', True)),
            is_staff=bool(data.get('is_staff', role in ['moderator', 'admin']))
        )

        UserProfile.objects.create(
            user=user,
            role=role,
            phone=data.get('phone', ''),
            company_name=data.get('company_name', ''),
            license_number=data.get('license_number', ''),
            avatar_url=data.get('avatar_url', ''),
        )

        return JsonResponse({
            'success': True,
            'message': f'User "{user.username}" created successfully.',
            'user': serialize_user(user)
        }, status=201)

    # GET
    qs = User.objects.all().select_related('profile')

    role = request.GET.get('role')
    if role:
        qs = qs.filter(profile__role__iexact=role)

    active = request.GET.get('is_active') or request.GET.get('active')
    if active in ['true', '1']:
        qs = qs.filter(is_active=True)
    elif active in ['false', '0']:
        qs = qs.filter(is_active=False)

    search = request.GET.get('search') or request.GET.get('q')
    if search:
        qs = qs.filter(
            Q(username__icontains=search) |
            Q(email__icontains=search) |
            Q(first_name__icontains=search) |
            Q(last_name__icontains=search) |
            Q(profile__company_name__icontains=search) |
            Q(profile__phone__icontains=search)
        )

    results = [serialize_user(u) for u in qs.order_by('-date_joined')]
    return JsonResponse({
        'total': qs.count(),
        'count': qs.count(),
        'results': results
    })


@csrf_exempt
def user_detail_update_delete(request, pk):
    """
    GET /api/users/<pk>/
    PATCH / PUT /api/users/<pk>/
    DELETE /api/users/<pk>/
    """
    try:
        user = User.objects.select_related('profile').get(pk=pk)
    except User.DoesNotExist:
        return JsonResponse({'error': 'User not found.'}, status=404)

    if request.method == 'DELETE':
        user_name = user.username
        user.delete()
        return JsonResponse({
            'success': True,
            'message': f'User "{user_name}" (ID #{pk}) deleted successfully.'
        })

    if request.method in ['PUT', 'PATCH']:
        try:
            data = json.loads(request.body.decode('utf-8')) if request.body else request.POST.dict()
        except Exception:
            data = request.POST.dict()

        profile, _ = UserProfile.objects.get_or_create(user=user)

        action = data.get('action')
        if action == 'make_admin':
            user.is_staff = True
            user.is_superuser = True
            user.is_active = True
            profile.role = 'admin'
        elif action == 'make_normal':
            user.is_staff = False
            user.is_superuser = False
            profile.role = 'buyer'
        elif action == 'block':
            user.is_active = False
        elif action == 'unblock':
            user.is_active = True

        if 'first_name' in data:
            user.first_name = data['first_name']
        if 'last_name' in data:
            user.last_name = data['last_name']
        if 'email' in data:
            user.email = data['email']
        if 'is_active' in data or 'isActive' in data:
            user.is_active = bool(data.get('is_active', data.get('isActive')))
        if 'is_staff' in data:
            user.is_staff = bool(data['is_staff'])
        if 'is_superuser' in data:
            user.is_superuser = bool(data['is_superuser'])
        if 'password' in data and data['password']:
            user.set_password(data['password'])
        user.save()

        if 'role' in data:
            profile.role = data['role']
        if 'phone' in data:
            profile.phone = data['phone']
        if 'company_name' in data:
            profile.company_name = data['company_name']
        if 'license_number' in data:
            profile.license_number = data['license_number']
        if 'avatar_url' in data:
            profile.avatar_url = data['avatar_url']
        profile.save()

        return JsonResponse({
            'success': True,
            'message': f'User "{user.username}" updated successfully.',
            'user': serialize_user(user)
        })

    return JsonResponse(serialize_user(user))


def frontend_page(request, page_name="index.html"):
    """
    Renders any frontend HTML page directly from the project root.
    Provides complete, seamless synchronization between Django backend, admin panel, and frontend interface.
    Handles /, /<page>.html, and /<page>/ cleanly.
    """
    frontend_dir = Path(__file__).resolve().parent.parent.parent
    clean_name = page_name or "index.html"
    if clean_name.endswith('/'):
        clean_name = clean_name.rstrip('/')
    if not clean_name.endswith('.html'):
        clean_name = f"{clean_name}.html"

    target_path = frontend_dir / clean_name
    if target_path.exists() and target_path.is_file():
        with open(target_path, 'r', encoding='utf-8') as f:
            return HttpResponse(f.read(), content_type='text/html; charset=utf-8')

    # Fallback to index.html if requested page not found
    index_path = frontend_dir / 'index.html'
    if index_path.exists():
        with open(index_path, 'r', encoding='utf-8') as f:
            return HttpResponse(f.read(), content_type='text/html; charset=utf-8')

    return HttpResponse("Frontend Page Not Found", status=404)


def consultancy_page(request):
    """
    Renders the dedicated FoyedProperty Advisory & Real Estate Consultancy Landing Page
    """
    return frontend_page(request, 'consultancy.html')


def submit_property_page(request):
    """
    Renders the Seamless Property Submission Wizard page
    """
    return frontend_page(request, 'submit-property.html')


