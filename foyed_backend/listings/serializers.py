from rest_framework import serializers
from .models import Category, Property, PropertyImage, PropertyInquiry

class CategorySerializer(serializers.ModelSerializer):
    property_count = serializers.IntegerField(source='properties.count', read_only=True)

    class Meta:
        model = Category
        fields = [
            'id', 'name', 'slug', 'icon', 'description',
            'is_active', 'order', 'property_count', 'created_at'
        ]


class PropertyImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = PropertyImage
        fields = [
            'id', 'property', 'image', 'image_url',
            'caption', 'is_primary', 'order', 'created_at'
        ]


class PropertySerializer(serializers.ModelSerializer):
    category_details = CategorySerializer(source='property_category', read_only=True)
    images = PropertyImageSerializer(source='property_images', many=True, read_only=True)
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    property_type_display = serializers.CharField(source='get_property_type_display', read_only=True)
    badge_type_display = serializers.CharField(source='get_badge_type_display', read_only=True)

    class Meta:
        model = Property
        fields = [
            'id',
            'title',
            'slug',
            'category',
            'category_display',
            'property_category',
            'category_details',
            'property_type',
            'property_type_display',
            'price',
            'currency',
            'address',
            'city',
            'country',
            'latitude',
            'longitude',
            'bedrooms',
            'bathrooms',
            'area_sqft',
            'parking_spaces',
            'year_built',
            'furnishing',
            'hoa_monthly',
            'property_tax_annual',
            'description',
            'amenities',
            'image',
            'image_url',
            'gallery_images',
            'images',
            'video_url',
            'virtual_tour_url',
            'badge_type',
            'badge_type_display',
            'is_featured',
            'is_verified',
            'deed_reference',
            'status',
            'owner_name',
            'owner_email',
            'owner_phone',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'slug', 'created_at', 'updated_at']


class PropertyInquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = PropertyInquiry
        fields = '__all__'
        read_only_fields = ['id', 'created_at', 'updated_at']
