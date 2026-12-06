"""
Django settings for foyed_backend project.
FoyedProperty Marketplace, Consultancy, Professional Network, and Knowledge Hub.
"""

from pathlib import Path
import os

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

# Load local environment variables from .env
_env_file = BASE_DIR / '.env'
if _env_file.exists():
    try:
        with open(_env_file, 'r', encoding='utf-8') as _f:
            for _line in _f:
                _line = _line.strip()
                if _line and not _line.startswith('#') and '=' in _line:
                    _k, _v = _line.split('=', 1)
                    _k = _k.strip()
                    _v = _v.strip().strip("'\"")
                    if _k and _k not in os.environ:
                        os.environ[_k] = _v
    except Exception:
        pass

# SECURITY WARNING: keep the secret key used in production secret!
SECRET_KEY = os.environ.get('SECRET_KEY', 'django-insecure-)63brk!6^%m7qm4ilh!kwz6b-amzb-ysq2lnrml-4%%0-%mxpb')

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = os.environ.get('DEBUG', 'True').lower() in ('true', '1')

ALLOWED_HOSTS = ['*']


# Application definition

INSTALLED_APPS = [
    # Luxury Django Admin theme (django-jazzmin)
    'jazzmin',

    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    # Django REST Framework
    'rest_framework',

    # FoyedProperty Core Apps
    'listings.apps.ListingsConfig',
    'consultancy.apps.ConsultancyConfig',
    'professionals.apps.ProfessionalsConfig',
    'knowledge.apps.KnowledgeConfig',
    'whatsapp_bot.apps.WhatsappBotConfig',
]

MIDDLEWARE = [
    # Universal Cross-Origin Resource Sharing (CORS)
    'foyed_backend.middleware.CorsMiddleware',

    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'foyed_backend.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [BASE_DIR / 'templates'],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
                'foyed_backend.context_processors.admin_dashboard_metrics',
            ],
        },
    },
]

WSGI_APPLICATION = 'foyed_backend.wsgi.application'
ASGI_APPLICATION = 'foyed_backend.asgi.application'


# Database
# https://docs.djangoproject.com/en/6.1/ref/settings/#databases

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}


# Password validation
# https://docs.djangoproject.com/en/6.1/ref/settings/#auth-password-validators

AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]


# Internationalization
# https://docs.djangoproject.com/en/6.1/topics/i18n/

LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True


# Static files (CSS, JavaScript, Images)
# https://docs.djangoproject.com/en/6.1/howto/static-files/

STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
STATICFILES_DIRS = [
    BASE_DIR / 'static',
]

MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'

# Large file and media payload uploads for high-res property photo submissions
DATA_UPLOAD_MAX_MEMORY_SIZE = 50 * 1024 * 1024  # 50 MB
FILE_UPLOAD_MAX_MEMORY_SIZE = 50 * 1024 * 1024  # 50 MB
DATA_UPLOAD_MAX_NUMBER_FIELDS = 10000

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'


# Jazzmin Luxury Theme Configuration
JAZZMIN_SETTINGS = {
    "site_title": "FoyedProperty Admin",
    "site_header": "FoyedProperty",
    "site_brand": "FoyedProperty Executive",
    "welcome_sign": "FoyedProperty Real Estate ERP & Moderation Control",
    "copyright": "FoyedProperty International Real Estate Ltd.",
    "search_model": ["listings.Property"],
    "user_avatar": None,
    "topmenu_links": [
        {"name": "Executive Dashboard", "url": "admin:index", "permissions": ["auth.view_user"]},
        {"name": "👥 Users & Roles", "url": "/admin/auth/user/"},
        {"name": "Listing Moderation", "url": "/admin/listings/property/?status__exact=pending"},
        {"name": "Appointments", "url": "/admin/listings/propertyinquiry/"},
        {"name": "Consultancy", "url": "/admin/consultancy/consultationrequest/"},
        {"name": "Audits", "url": "/admin/professionals/professionalapplication/"},
        {"name": "Editorial CMS", "url": "/admin/knowledge/article/"},
        {"name": "Marketplace ↗", "url": "/", "new_window": True},
    ],
    "show_sidebar": True,
    "navigation_expanded": True,
    "order_with_respect_to": [
        "listings",
        "consultancy",
        "professionals",
        "knowledge",
        "auth",
    ],
    "custom_links": {
        "listings": [{
            "name": "⚡ Pending Moderation Queue",
            "url": "/admin/listings/property/?status__exact=pending",
            "icon": "fas fa-shield-alt text-warning",
        }, {
            "name": "★ Trophy Properties",
            "url": "/admin/listings/property/?badge_type__exact=trophy",
            "icon": "fas fa-star text-warning",
        }],
        "consultancy": [{
            "name": "📅 Showing & Advisory Queue",
            "url": "/admin/consultancy/consultationrequest/?status__exact=pending",
            "icon": "fas fa-calendar-check text-success",
        }],
        "professionals": [{
            "name": "⚖️ Pending Audits",
            "url": "/admin/professionals/professionalapplication/?status__exact=pending",
            "icon": "fas fa-user-check text-primary",
        }],
        "auth": [{
            "name": "👑 All Users & Access Controls",
            "url": "/admin/auth/user/",
            "icon": "fas fa-user-shield text-warning",
        }, {
            "name": "🚫 Blocked Accounts Queue",
            "url": "/admin/auth/user/?is_active__exact=0",
            "icon": "fas fa-user-slash text-danger",
        }]
    },
    "icons": {
        "auth": "fas fa-users-cog",
        "auth.user": "fas fa-user",
        "auth.Group": "fas fa-users",
        "listings.UserProfile": "fas fa-id-card",
        "listings.Property": "fas fa-building",
        "listings.Category": "fas fa-tags",
        "listings.PropertyImage": "fas fa-images",
        "listings.PropertyInquiry": "fas fa-calendar-check",
        "listings.SavedSearch": "fas fa-bookmark",
        "consultancy.ConsultancyService": "fas fa-handshake",
        "consultancy.ConsultationRequest": "fas fa-calendar-alt",
        "professionals.Professional": "fas fa-user-tie",
        "professionals.ProfessionalApplication": "fas fa-id-badge",
        "knowledge.Article": "fas fa-newspaper",
        "whatsapp_bot.WhatsAppCustomer": "fab fa-whatsapp",
        "whatsapp_bot.WhatsAppMessage": "fas fa-comments",
    },
    "default_icon_parents": "fas fa-chevron-circle-right",
    "default_icon_children": "fas fa-circle",
    "related_modal_active": False,
    "custom_css": "admin/css/foyed_admin.css",
    "custom_js": "admin/js/foyed_admin.js",
    "use_google_fonts_cdn": False,
    "show_ui_builder": False,
    "changeform_format": "horizontal_tabs",
    "changeform_format_overrides": {
        "listings.property": "horizontal_tabs",
        "consultancy.consultationrequest": "horizontal_tabs",
        "professionals.professional": "horizontal_tabs",
        "knowledge.article": "horizontal_tabs",
    },
}

JAZZMIN_UI_TWEAKS = {
    "navbar_small_text": False,
    "footer_small_text": False,
    "body_small_text": False,
    "brand_small_text": False,
    "brand_colour": "navbar-dark",
    "accent": "accent-warning",
    "navbar": "navbar-dark",
    "no_navbar_border": False,
    "navbar_fixed": True,
    "layout_boxed": False,
    "footer_fixed": False,
    "sidebar_fixed": True,
    "sidebar": "sidebar-dark-warning",
    "sidebar_nav_small_text": False,
    "theme": "darkly",
    "default_theme_mode": "dark",
    "button_classes": {
        "primary": "btn-outline-primary",
        "secondary": "btn-outline-secondary",
        "info": "btn-info",
        "warning": "btn-warning",
        "danger": "btn-danger",
        "success": "btn-success"
    }
}

# In-Memory Cache for High-Speed Rate Limiting and OTP Cooldown Tracking
CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.locmem.LocMemCache',
        'LOCATION': 'foyedproperty-cache',
    }
}

# Gmail SMTP Configuration for User Email OTP & Password Reset
EMAIL_BACKEND = os.environ.get('EMAIL_BACKEND', 'django.core.mail.backends.smtp.EmailBackend')
EMAIL_HOST = os.environ.get('EMAIL_HOST', 'smtp.gmail.com')
EMAIL_PORT = int(os.environ.get('EMAIL_PORT', 587))
EMAIL_USE_TLS = os.environ.get('EMAIL_USE_TLS', 'True').lower() in ('true', '1')
EMAIL_HOST_USER = os.environ.get('EMAIL_HOST_USER', '')
EMAIL_HOST_PASSWORD = os.environ.get('EMAIL_HOST_PASSWORD', '')
DEFAULT_FROM_EMAIL = os.environ.get('DEFAULT_FROM_EMAIL', EMAIL_HOST_USER or 'noreply@foyedproperty.com')

# Django REST Framework Configuration with JWT & Session Authentication
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'foyed_backend.jwt_auth.JWTAuthentication',
        'rest_framework.authentication.SessionAuthentication',
        'rest_framework.authentication.BasicAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticatedOrReadOnly',
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
}

# ==============================================================================
# Meta WhatsApp Cloud API Integration
# ==============================================================================
WHATSAPP_PHONE_NUMBER_ID = os.environ.get('WHATSAPP_PHONE_NUMBER_ID', '')
WHATSAPP_ACCESS_TOKEN = os.environ.get('WHATSAPP_ACCESS_TOKEN', '')
WHATSAPP_VERIFY_TOKEN = os.environ.get('WHATSAPP_VERIFY_TOKEN', 'foyed_property_secure_webhook_token_2026')
WHATSAPP_BUSINESS_PHONE_NUMBER = os.environ.get('WHATSAPP_BUSINESS_PHONE_NUMBER', '+8801401813864')
WHATSAPP_API_VERSION = os.environ.get('WHATSAPP_API_VERSION', 'v21.0')

