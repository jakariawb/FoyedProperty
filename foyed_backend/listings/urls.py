from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views, api_views

router = DefaultRouter()
router.register(r'properties', api_views.PropertyViewSet, basename='property')
router.register(r'categories', api_views.CategoryViewSet, basename='category')
router.register(r'property-images', api_views.PropertyImageViewSet, basename='property-image')

urlpatterns = [
    # Specific custom actions (Placed first to avoid router collision)
    path('properties/submit/', views.property_submit, name='property_submit'),
    path('properties/<int:pk>/moderate/', views.property_moderate, name='property_moderate'),
    path('properties/<str:identifier>/delete/', views.property_delete, name='property_delete'),
    path('properties/<int:pk>/delete/', views.property_delete, name='property_delete_int'),
    path('properties/<int:pk>/', views.property_detail_update_delete, name='property_detail_int'),
    path('properties/<str:identifier>/', views.property_detail_update_delete, name='property_detail_str'),
    path('properties/<str:identifier>/inquire/', views.property_inquiry, name='property_inquire'),
    path('inquiries/', views.property_inquiry, name='property_inquiries'),
    path('saved-searches/', views.saved_searches, name='saved_searches'),

    # DRF ViewSets (CRUD, search, filtering, pagination)
    path('', include(router.urls)),
]
