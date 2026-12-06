from django.urls import path
from . import views

urlpatterns = [
    path('', views.professional_list, name='professional_list'),
    path('apply/', views.professional_apply, name='professional_apply'),
    path('applications/', views.application_queue, name='application_queue'),
    path('<str:identifier>/delete/', views.professional_detail, name='professional_delete'),
    path('<str:identifier>/', views.professional_detail, name='professional_detail'),
]
