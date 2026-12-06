from django.urls import path
from . import views

urlpatterns = [
    # Meta WhatsApp Cloud API Webhook
    path('webhook/', views.whatsapp_webhook, name='whatsapp_webhook'),

    # Public Connection Config for Frontend Floating Widget
    path('config/', views.whatsapp_public_config, name='whatsapp_public_config'),

    # Staff / Admin Live Reply Dispatcher
    path('admin/reply/', views.whatsapp_admin_reply, name='whatsapp_admin_reply'),
]
