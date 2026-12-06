"""
URL configuration for foyed_backend project.
FoyedProperty Marketplace, Consultancy, Professional Network, and Knowledge Hub.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from . import views

def api_root(request):
    return JsonResponse({
        'platform': 'FoyedProperty International Real Estate API',
        'version': '1.0.0',
        'status': 'online',
        'architecture_modules': {
            'dashboard_metrics': '/api/dashboard/stats/',
            'auth_rbac': {
                'register': '/api/auth/register/',
                'login': '/api/auth/login/',
                'me': '/api/auth/me/',
                'logout': '/api/auth/logout/',
            },
            'marketplace_engine': {
                'properties': '/api/properties/',
                'submit_listing': '/api/properties/submit/',
                'showing_inquiries': '/api/inquiries/',
                'saved_searches': '/api/saved-searches/',
            },
            'consultancy_system': {
                'advisory_tracks': '/api/consultancy/services/',
                'consultation_bookings': '/api/consultancy/requests/',
            },
            'professional_network': {
                'specialists_directory': '/api/professionals/',
                'credential_application': '/api/professionals/apply/',
                'verification_audit_queue': '/api/professionals/applications/',
            },
            'knowledge_cms': {
                'articles_hub': '/api/articles/',
                'editorial_publish': '/api/articles/publish/',
            },
            'admin_control_center': '/admin/',
        }
    })

urlpatterns = [
    # Luxury Django Admin Panel (Jazzmin)
    path('admin/', admin.site.urls),

    # API Root Directory
    path('api/', api_root, name='api_root'),

    # Operational Dashboard Metrics
    path('api/dashboard/stats/', views.dashboard_stats, name='dashboard_stats'),

    # Authentication & RBAC (Roles: Admin, Moderator, Agent, Buyer)
    path('api/auth/register/', views.auth_register, name='auth_register'),
    path('api/auth/verify-email/', views.auth_verify_email, name='auth_verify_email'),
    path('api/auth/resend-otp/', views.auth_resend_otp, name='auth_resend_otp'),
    path('api/auth/login/', views.auth_login, name='auth_login'),
    path('api/auth/forgot-password/', views.auth_forgot_password, name='auth_forgot_password'),
    path('api/auth/reset-password/', views.auth_reset_password, name='auth_reset_password'),
    path('api/auth/refresh/', views.auth_refresh_token, name='auth_refresh_token'),
    path('api/auth/me/', views.auth_me, name='auth_me'),
    path('api/auth/logout/', views.auth_logout, name='auth_logout'),

    # User Management API
    path('api/users/', views.user_list_create, name='user_list_create'),
    path('api/users/<int:pk>/', views.user_detail_update_delete, name='user_detail_update_delete'),

    # 1. Marketplace Listings, Inquiries & Saved Searches
    path('api/', include('listings.urls')),

    # 2. Consultancy & Advisory Tracks
    path('api/consultancy/', include('consultancy.urls')),

    # 3. Professional Specialist Network (both /api/professionals/ and /api/specialists/)
    path('api/professionals/', include('professionals.urls')),
    path('api/specialists/', include('professionals.urls')),

    # 4. Knowledge Center & Educational Hub
    path('api/articles/', include('knowledge.urls')),
    path('api/knowledge/', include('knowledge.urls')),

    # 4.1 Meta WhatsApp Cloud API Concierge & Webhook
    path('api/whatsapp/', include('whatsapp_bot.urls')),

    # 5. Dedicated Consultancy Landing Page
    path('consultancy/', views.consultancy_page, name='consultancy_page'),
    path('consultancy.html', views.consultancy_page, name='consultancy_html'),

    # 6. Seamless Property Submission Wizard
    path('submit-property/', views.submit_property_page, name='submit_property_page'),
    path('submit-property.html', views.submit_property_page, name='submit_property_html'),

    # 7. Unified Frontend Portal Routes (Home, Marketplace, Directory, Moderation)
    path('', views.frontend_page, {'page_name': 'index.html'}, name='home'),
    path('index.html', views.frontend_page, {'page_name': 'index.html'}, name='index_html'),
    path('listings/', views.frontend_page, {'page_name': 'listings.html'}, name='listings_page'),
    path('professionals/', views.frontend_page, {'page_name': 'professionals.html'}, name='professionals_page'),
    path('moderation/', views.frontend_page, {'page_name': 'moderation.html'}, name='moderation_page'),
    path('consultancy-admin/', views.frontend_page, {'page_name': 'consultancy-admin.html'}, name='consultancy_admin_page'),
    path('saved-items/', views.frontend_page, {'page_name': 'saved-items.html'}, name='saved_items_page'),
    path('knowledge-center/', views.frontend_page, {'page_name': 'knowledge-center.html'}, name='knowledge_center_page'),
    path('login/', views.frontend_page, {'page_name': 'login.html'}, name='login_page'),
    path('register/', views.frontend_page, {'page_name': 'register.html'}, name='register_page'),
    path('verify-otp/', views.frontend_page, {'page_name': 'verify-otp.html'}, name='verify_otp_page'),
    path('forgot-password/', views.frontend_page, {'page_name': 'forgot-password.html'}, name='forgot_password_page'),
    path('reset-password/', views.frontend_page, {'page_name': 'reset-password.html'}, name='reset_password_page'),
    path('<str:page_name>.html', views.frontend_page, name='frontend_html_page'),
]

from django.contrib.staticfiles.urls import staticfiles_urlpatterns
from django.views.static import serve
from django.urls import re_path

if settings.DEBUG:
    frontend_dir = settings.BASE_DIR.parent
    urlpatterns += [
        path('css/<path:path>', serve, {'document_root': frontend_dir / 'css'}),
        path('js/<path:path>', serve, {'document_root': frontend_dir / 'js'}),
        path('images/<path:path>', serve, {'document_root': frontend_dir / 'images'}),
        # Universal sub-path static asset serving (supports any /<page>/css/... or /<page>/js/...)
        re_path(r'^(?:[^/]+/)+css/(?P<path>.*)$', serve, {'document_root': frontend_dir / 'css'}),
        re_path(r'^(?:[^/]+/)+js/(?P<path>.*)$', serve, {'document_root': frontend_dir / 'js'}),
        re_path(r'^(?:[^/]+/)+images/(?P<path>.*)$', serve, {'document_root': frontend_dir / 'images'}),
    ]
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += staticfiles_urlpatterns()
