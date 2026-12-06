from django.urls import path
from . import views

urlpatterns = [
    path('', views.article_list, name='article_list'),
    path('publish/', views.article_publish, name='article_publish'),
    path('<str:slug>/', views.article_detail, name='article_detail'),
]
