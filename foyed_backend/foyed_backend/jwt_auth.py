"""
FoyedProperty Cryptographic JWT Token Engine
Implements standard RFC 7519 JSON Web Tokens (HS256) with zero external dependencies.
Provides access and refresh token generation, verification, and DRF JWTAuthentication.
"""

import json
import hmac
import hashlib
import base64
import time
import uuid
from datetime import timedelta
from django.conf import settings
from django.contrib.auth.models import User
from rest_framework.authentication import BaseAuthentication
from rest_framework import exceptions


def _base64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode('utf-8').rstrip('=')


def _base64url_decode(data: str) -> bytes:
    padding = '=' * (4 - (len(data) % 4)) if len(data) % 4 != 0 else ''
    return base64.urlsafe_b64decode((data + padding).encode('utf-8'))


def create_jwt_token(payload: dict, secret_key: str = None) -> str:
    """Creates an RFC 7519 compliant HS256 JWT string."""
    key = (secret_key or settings.SECRET_KEY).encode('utf-8')
    header = {"alg": "HS256", "typ": "JWT"}

    header_bytes = json.dumps(header, separators=(',', ':')).encode('utf-8')
    payload_bytes = json.dumps(payload, separators=(',', ':')).encode('utf-8')

    header_encoded = _base64url_encode(header_bytes)
    payload_encoded = _base64url_encode(payload_bytes)

    signing_input = f"{header_encoded}.{payload_encoded}".encode('utf-8')
    signature = hmac.new(key, signing_input, hashlib.sha256).digest()
    signature_encoded = _base64url_encode(signature)

    return f"{header_encoded}.{payload_encoded}.{signature_encoded}"


def decode_jwt_token(token: str, secret_key: str = None, verify_type: str = None) -> dict:
    """
    Decodes and validates an HS256 JWT.
    Checks signature using constant-time comparison, verifies expiration, and optional token type.
    Returns payload dictionary on success, or None on validation failure.
    """
    if not token or not isinstance(token, str):
        return None

    parts = token.strip().split('.')
    if len(parts) != 3:
        return None

    header_encoded, payload_encoded, signature_encoded = parts
    key = (secret_key or settings.SECRET_KEY).encode('utf-8')

    # Verify signature
    signing_input = f"{header_encoded}.{payload_encoded}".encode('utf-8')
    expected_sig = hmac.new(key, signing_input, hashlib.sha256).digest()
    expected_sig_encoded = _base64url_encode(expected_sig)

    if not hmac.compare_digest(signature_encoded, expected_sig_encoded):
        return None

    # Decode and parse payload
    try:
        payload_bytes = _base64url_decode(payload_encoded)
        payload = json.loads(payload_bytes.decode('utf-8'))
    except Exception:
        return None

    # Check expiration
    exp = payload.get('exp')
    if exp is not None and time.time() > exp:
        return None

    # Check token type
    if verify_type and payload.get('token_type') != verify_type:
        return None

    return payload


def generate_tokens_for_user(user: User, access_duration=timedelta(hours=24), refresh_duration=timedelta(days=7)) -> dict:
    """Generates a standard JWT Access Token and Refresh Token pair for an authenticated user."""
    profile = getattr(user, 'profile', None)
    role = getattr(profile, 'role', 'buyer') if profile else ('admin' if user.is_superuser else 'buyer')
    now = int(time.time())

    access_payload = {
        'token_type': 'access',
        'jti': str(uuid.uuid4()),
        'user_id': user.id,
        'username': user.username,
        'email': user.email,
        'role': role,
        'is_staff': user.is_staff,
        'is_superuser': user.is_superuser,
        'iat': now,
        'exp': now + int(access_duration.total_seconds()),
    }

    refresh_payload = {
        'token_type': 'refresh',
        'jti': str(uuid.uuid4()),
        'user_id': user.id,
        'username': user.username,
        'email': user.email,
        'iat': now,
        'exp': now + int(refresh_duration.total_seconds()),
    }

    return {
        'access_token': create_jwt_token(access_payload),
        'refresh_token': create_jwt_token(refresh_payload),
        'token_type': 'Bearer',
        'expires_in': int(access_duration.total_seconds()),
    }


class JWTAuthentication(BaseAuthentication):
    """
    Custom Django REST Framework Authentication class.
    Extracts Bearer JWT token from Authorization header and sets request.user.
    """
    def authenticate(self, request):
        auth_header = request.headers.get('Authorization') or request.META.get('HTTP_AUTHORIZATION')
        if not auth_header:
            return None

        parts = auth_header.strip().split()
        if len(parts) != 2 or parts[0].lower() not in ('bearer', 'jwt'):
            return None

        raw_token = parts[1]
        payload = decode_jwt_token(raw_token, verify_type='access')
        if not payload:
            raise exceptions.AuthenticationFailed('Invalid or expired authentication token.')

        user_id = payload.get('user_id')
        if not user_id:
            raise exceptions.AuthenticationFailed('Malformed token payload: user_id missing.')

        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            raise exceptions.AuthenticationFailed('User account no longer exists.')

        if not user.is_active:
            raise exceptions.AuthenticationFailed('This user account is inactive or pending email verification.')

        return (user, raw_token)
