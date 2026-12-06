from django.urls import path
from . import views

urlpatterns = [
    path('services/', views.service_list, name='service_list'),
    path('services/<slug:slug>/', views.service_detail, name='service_detail'),
    path('requests/', views.consultation_requests, name='consultation_requests'),
    path('requests/<int:pk>/schedule/', views.schedule_request, name='schedule_request'),
    path('requests/<int:pk>/delete/', views.delete_request, name='delete_request'),
]
