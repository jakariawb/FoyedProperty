from decimal import Decimal
from django.db.models import Q
from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.pagination import PageNumberPagination

from .models import Category, Property, PropertyImage, PropertyInquiry
from .serializers import (
    CategorySerializer,
    PropertySerializer,
    PropertyImageSerializer,
    PropertyInquirySerializer
)

class StandardResultsPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = 'page_size'
    max_page_size = 100


class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Custom permission:
    - Read (GET, HEAD, OPTIONS): Public access.
    - Write (POST, PUT, PATCH, DELETE): Admin / Staff only.
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)


class CategoryViewSet(viewsets.ModelViewSet):
    """
    API endpoint for Property Categories (Apartment, House, Land, Villa, Commercial, Penthouse)
    - GET: Public
    - POST, PUT, DELETE: Admin Only
    """
    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = 'slug'


class PropertyImageViewSet(viewsets.ModelViewSet):
    """
    API endpoint for Property Gallery Images
    - GET: Public
    - POST, PUT, DELETE: Admin Only
    """
    queryset = PropertyImage.objects.all()
    serializer_class = PropertyImageSerializer
    permission_classes = [IsAdminOrReadOnly]


class PropertyViewSet(viewsets.ModelViewSet):
    """
    Comprehensive Property REST API Engine:
    - Full CRUD with Admin-only write permissions (Create, Update, Delete).
    - Multi-parameter Search & Filtering:
        ?search=dubai / marina
        ?category=apartment / villa / buy / rent / lease
        ?city=Dhaka
        ?min_price=100000&max_price=5000000
        ?bedrooms=3
        ?bathrooms=2
        ?verified=true
        ?featured=true
        ?badge=trophy
        ?ordering=-price / price / -created_at / -area_sqft
    """
    queryset = Property.objects.all()
    serializer_class = PropertySerializer
    permission_classes = [IsAdminOrReadOnly]
    pagination_class = StandardResultsPagination
    lookup_field = 'pk'

    def get_object(self):
        """Allow lookup by both primary key ID and slug string"""
        lookup_val = self.kwargs.get(self.lookup_field)
        if str(lookup_val).isdigit():
            return Property.objects.get(pk=int(lookup_val))
        return Property.objects.get(slug=lookup_val)

    def destroy(self, request, *args, **kwargs):
        """Delete property listing with cascade cleanup for images and friendly response"""
        instance = self.get_object()
        prop_id = instance.id
        prop_title = instance.title
        try:
            instance.images.all().delete()
        except Exception:
            pass
        self.perform_destroy(instance)
        return Response({
            'success': True,
            'message': f'Property "{prop_title}" (ID #{prop_id}) deleted successfully.'
        }, status=status.HTTP_200_OK)

    def get_queryset(self):
        qs = Property.objects.all()
        params = self.request.query_params

        # 1. Moderation Status Filtering
        status_param = params.get('status')
        show_all = params.get('all') in ['true', '1'] or status_param == 'all'
        is_staff = self.request.user and self.request.user.is_authenticated and self.request.user.is_staff
        if not is_staff and not status_param and not show_all:
            # Default marketplace view only shows active listings
            qs = qs.filter(status='active')
        elif status_param and status_param != 'all':
            qs = qs.filter(status=status_param)

        # 2. Category Filtering (supports both transaction type and Category model slug/name)
        cat = params.get('category')
        if cat:
            qs = qs.filter(
                Q(category__iexact=cat) |
                Q(property_category__slug__iexact=cat) |
                Q(property_category__name__icontains=cat) |
                Q(property_type__iexact=cat)
            )

        # 3. Property Type Filtering
        p_type = params.get('type') or params.get('property_type')
        if p_type:
            qs = qs.filter(property_type__iexact=p_type)

        # 4. Location Filtering (City, Address, Country)
        loc = params.get('city') or params.get('location')
        if loc:
            qs = qs.filter(
                Q(city__icontains=loc) |
                Q(address__icontains=loc) |
                Q(country__icontains=loc)
            )

        # 5. Price Range Filtering
        min_p = params.get('min_price')
        if min_p:
            try:
                qs = qs.filter(price__gte=Decimal(min_p))
            except (ValueError, ArithmeticError):
                pass

        max_p = params.get('max_price')
        if max_p:
            try:
                qs = qs.filter(price__lte=Decimal(max_p))
            except (ValueError, ArithmeticError):
                pass

        # 6. Bedrooms & Bathrooms
        beds = params.get('bedrooms')
        if beds and beds.isdigit():
            qs = qs.filter(bedrooms__gte=int(beds))

        baths = params.get('bathrooms')
        if baths and baths.isdigit():
            qs = qs.filter(bathrooms__gte=int(baths))

        # 7. Verification & Badges
        if params.get('verified') in ['true', '1']:
            qs = qs.filter(is_verified=True)

        if params.get('featured') in ['true', '1']:
            qs = qs.filter(is_featured=True)

        badge = params.get('badge') or params.get('badge_type')
        if badge:
            qs = qs.filter(badge_type__iexact=badge)

        # 8. Full-Text Global Search
        search = params.get('search') or params.get('q')
        if search:
            qs = qs.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search) |
                Q(address__icontains=search) |
                Q(city__icontains=search) |
                Q(deed_reference__icontains=search) |
                Q(owner_name__icontains=search)
            )

        # 9. Ordering / Sorting
        sort = params.get('ordering') or params.get('sort', '-created_at')
        valid_sorts = [
            'price', '-price',
            'created_at', '-created_at',
            'area_sqft', '-area_sqft',
            'bedrooms', '-bedrooms'
        ]
        if sort in valid_sorts:
            qs = qs.order_by(sort)

        return qs

    @action(detail=True, methods=['get'])
    def gallery(self, request, pk=None):
        """Return gallery images for a specific property"""
        prop = self.get_object()
        images = prop.property_images.all()
        serializer = PropertyImageSerializer(images, many=True)
        return Response(serializer.data)
