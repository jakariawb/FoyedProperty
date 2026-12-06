import json
import base64
import uuid
from pathlib import Path
from decimal import Decimal
from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.db.models import Q
from .models import Property, PropertyInquiry, SavedSearch, Category, PropertyImage


def save_base64_image(b64_string, filename_prefix="prop"):
    """
    If b64_string is a data URL (data:image/jpeg;base64,...), decodes it and saves to MEDIA_ROOT/properties.
    Returns relative MEDIA URL (e.g. /media/properties/prop_123_abc.jpg) or original URL if not base64.
    """
    if not b64_string or not isinstance(b64_string, str):
        return ""
    if not b64_string.startswith("data:image/"):
        return b64_string
    try:
        header, encoded = b64_string.split(";base64,", 1)
        ext = "jpg"
        if "png" in header:
            ext = "png"
        elif "webp" in header:
            ext = "webp"
        elif "gif" in header:
            ext = "gif"
        data = base64.b64decode(encoded)
        props_dir = Path(settings.MEDIA_ROOT) / 'properties'
        props_dir.mkdir(parents=True, exist_ok=True)
        unique_name = f"{filename_prefix}_{uuid.uuid4().hex[:10]}.{ext}"
        target_path = props_dir / unique_name
        with open(target_path, 'wb') as f:
            f.write(data)
        return f"{settings.MEDIA_URL}properties/{unique_name}"
    except Exception as e:
        print(f"Warning: could not save base64 image to disk: {e}")
        return ""


def serialize_property(prop):
    return {
        'id': prop.id,
        'title': prop.title,
        'slug': prop.slug,
        'category': prop.category,
        'category_display': prop.get_category_display(),
        'property_category': prop.property_category.name if prop.property_category else None,
        'property_type': prop.property_type,
        'property_type_display': prop.get_property_type_display(),
        'price': float(prop.price),
        'currency': prop.currency,
        'address': prop.address,
        'city': prop.city,
        'country': prop.country,
        'latitude': float(prop.latitude) if prop.latitude else None,
        'longitude': float(prop.longitude) if prop.longitude else None,
        'bedrooms': prop.bedrooms,
        'bathrooms': prop.bathrooms,
        'area_sqft': prop.area_sqft,
        'parking_spaces': prop.parking_spaces,
        'year_built': prop.year_built,
        'furnishing': prop.furnishing,
        'hoa_monthly': float(prop.hoa_monthly) if prop.hoa_monthly else None,
        'property_tax_annual': float(prop.property_tax_annual) if prop.property_tax_annual else None,
        'description': prop.description,
        'amenities': prop.amenities,
        'image_url': prop.image.url if prop.image else (prop.image_url or ''),
        'gallery_images': prop.gallery_images or [],
        'video_url': prop.video_url,
        'virtual_tour_url': prop.virtual_tour_url,
        'is_featured': prop.is_featured,
        'is_verified': prop.is_verified,
        'deed_reference': prop.deed_reference,
        'status': prop.status,
        'owner_name': prop.owner_name,
        'owner_email': prop.owner_email,
        'owner_phone': prop.owner_phone,
        'created_at': prop.created_at.isoformat(),
    }


def property_list(request):
    """
    GET /api/properties/
    Supports filtering by category, type, min_price, max_price, city, verified, search
    """
    qs = Property.objects.all()

    # Filter by moderation status (default to active for public queries unless status specified)
    status_param = request.GET.get('status', 'active')
    if status_param and status_param != 'all':
        qs = qs.filter(status=status_param)

    category = request.GET.get('category')
    if category:
        qs = qs.filter(category__iexact=category)

    prop_type = request.GET.get('type')
    if prop_type:
        qs = qs.filter(property_type__iexact=prop_type)

    city = request.GET.get('city')
    if city:
        qs = qs.filter(city__icontains=city)

    verified = request.GET.get('verified')
    if verified in ['true', '1']:
        qs = qs.filter(is_verified=True)

    featured = request.GET.get('featured')
    if featured in ['true', '1']:
        qs = qs.filter(is_featured=True)

    min_price = request.GET.get('min_price')
    if min_price:
        try:
            qs = qs.filter(price__gte=Decimal(min_price))
        except (ValueError, ArithmeticError):
            pass

    max_price = request.GET.get('max_price')
    if max_price:
        try:
            qs = qs.filter(price__lte=Decimal(max_price))
        except (ValueError, ArithmeticError):
            pass

    search = request.GET.get('search')
    if search:
        qs = qs.filter(
            Q(title__icontains=search) |
            Q(address__icontains=search) |
            Q(city__icontains=search) |
            Q(description__icontains=search)
        )

    sort = request.GET.get('sort', '-created_at')
    valid_sorts = ['price', '-price', 'created_at', '-created_at', 'area_sqft', '-area_sqft']
    if sort in valid_sorts:
        qs = qs.order_by(sort)

    total = qs.count()
    limit = int(request.GET.get('limit', 50))
    offset = int(request.GET.get('offset', 0))
    results = [serialize_property(p) for p in qs[offset:offset+limit]]

    return JsonResponse({
        'total': total,
        'count': len(results),
        'results': results,
    })


@csrf_exempt
def property_detail_update_delete(request, identifier=None, pk=None):
    """
    GET /api/properties/<id_or_slug>/
    PATCH/PUT /api/properties/<id_or_slug>/
    DELETE /api/properties/<id_or_slug>/
    Full property lifecycle management supporting frontend & admin deletions.
    """
    lookup_val = pk if pk is not None else identifier
    try:
        if str(lookup_val).isdigit():
            prop = Property.objects.get(pk=int(lookup_val))
        else:
            prop = Property.objects.get(slug=str(lookup_val))
    except Property.DoesNotExist:
        return JsonResponse({'error': 'Property listing not found'}, status=404)

    # 1. DELETE: Permanently delete property and its related images
    if request.method == 'DELETE':
        prop_id = prop.id
        prop_title = prop.title
        try:
            prop.images.all().delete()
        except Exception:
            pass
        prop.delete()
        return JsonResponse({
            'success': True,
            'message': f'Property listing "{prop_title}" (ID #{prop_id}) deleted successfully.'
        })

    # 2. PATCH / PUT: Partial or full property update
    elif request.method in ['PATCH', 'PUT']:
        try:
            data = json.loads(request.body.decode('utf-8')) if request.body else request.POST.dict()
        except Exception:
            data = request.POST.dict()

        for field in ['title', 'price', 'currency', 'status', 'is_verified', 'is_featured', 'badge_type', 'description', 'address', 'city', 'country']:
            if field in data:
                val = data[field]
                if field == 'price':
                    val = Decimal(str(val))
                setattr(prop, field, val)
        prop.save()
        return JsonResponse({
            'success': True,
            'message': f'Property "{prop.title}" updated successfully.',
            'property': serialize_property(prop)
        })

    # 3. GET: Return serialized property
    return JsonResponse(serialize_property(prop))


property_detail = property_detail_update_delete


@csrf_exempt
def property_delete(request, identifier=None, pk=None):
    """
    DELETE / POST /api/properties/<id_or_slug>/delete/
    Dedicated convenience endpoint for deleting a property listing from admin or frontend.
    """
    if request.method not in ['DELETE', 'POST']:
        return JsonResponse({'error': 'Method not allowed. Use DELETE or POST.'}, status=405)

    lookup_val = pk if pk is not None else identifier
    try:
        if str(lookup_val).isdigit():
            prop = Property.objects.get(pk=int(lookup_val))
        else:
            prop = Property.objects.get(slug=str(lookup_val))
    except Property.DoesNotExist:
        return JsonResponse({'error': 'Property listing not found'}, status=404)

    prop_id = prop.id
    prop_title = prop.title
    try:
        prop.images.all().delete()
    except Exception:
        pass
    prop.delete()
    return JsonResponse({
        'success': True,
        'message': f'Property listing "{prop_title}" (ID #{prop_id}) deleted successfully.'
    })


@csrf_exempt
def property_submit(request):
    """
    POST /api/properties/submit/
    Submits a new listing from the frontend wizard (For Sale, For Rent, or Commercial Lease)
    into the moderation queue in the Django Admin Panel.
    Supports both nested structure from submit.js ({ property: {...}, submitterName: ... })
    and flat JSON payloads.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed. Use POST.'}, status=405)

    try:
        data = json.loads(request.body.decode('utf-8')) if request.body else request.POST.dict()
    except Exception as e:
        return JsonResponse({'error': f'Invalid JSON payload: {str(e)}'}, status=400)

    # Allow nested 'property' dict or top-level keys
    prop_data = data.get('property') if isinstance(data.get('property'), dict) else {}

    # 1. Headline / Title
    title = prop_data.get('title') or data.get('title')
    if not title or not str(title).strip():
        return JsonResponse({'error': 'Property title is required.'}, status=400)
    title = str(title).strip()

    # 2. Price
    raw_price = prop_data.get('price') if prop_data.get('price') is not None else data.get('price')
    if raw_price is None or str(raw_price).strip() == '':
        return JsonResponse({'error': 'Property price is required.'}, status=400)
    try:
        price = Decimal(str(raw_price).replace(',', '').strip())
    except Exception:
        return JsonResponse({'error': f'Invalid price value: {raw_price}'}, status=400)

    # 3. Transaction Purpose / Category (buy / rent / lease)
    raw_cat = str(prop_data.get('category') or data.get('category') or data.get('purpose') or 'buy').lower().strip()
    if raw_cat in ['sale', 'buy', 'for sale', 'for-sale']:
        category = 'buy'
    elif raw_cat in ['rent', 'rental', 'for rent', 'for-rent']:
        category = 'rent'
    elif raw_cat in ['lease', 'commercial lease', 'commercial']:
        category = 'lease'
    else:
        category = 'buy'

    # 4. Property Type
    raw_type = str(
        prop_data.get('propertyType') or prop_data.get('property_type') or
        data.get('propertyType') or data.get('property_type') or 'apartment'
    ).lower().strip()
    type_map = {
        'penthouse': 'penthouse',
        'villa': 'villa',
        'mansion': 'villa',
        'estate': 'villa',
        'apartment': 'apartment',
        'duplex': 'apartment',
        'flat': 'apartment',
        'condo': 'apartment',
        'commercial': 'commercial',
        'office': 'commercial',
        'retail': 'commercial',
        'plot': 'plot',
        'land': 'plot',
    }
    property_type = type_map.get(raw_type, 'apartment')

    # Match Category model
    property_category = None
    cat_slug_candidate = 'land' if property_type == 'plot' else property_type
    matched_cat = Category.objects.filter(
        Q(slug=cat_slug_candidate) | Q(name__icontains=raw_type) | Q(slug__icontains=raw_type)
    ).first()
    if matched_cat:
        property_category = matched_cat

    # 5. Location
    loc = prop_data.get('location') if isinstance(prop_data.get('location'), dict) else {}
    coords = loc.get('coordinates') if isinstance(loc.get('coordinates'), dict) else {}

    address = loc.get('address') or data.get('address') or 'Undisclosed Address'
    city = loc.get('city') or data.get('city') or 'Dhaka'
    country = loc.get('country') or data.get('country') or 'Bangladesh'

    lat_val = coords.get('lat') or data.get('latitude')
    lng_val = coords.get('lng') or data.get('longitude')
    latitude = None
    longitude = None
    if lat_val is not None:
        try:
            latitude = Decimal(str(lat_val))
        except Exception:
            pass
    if lng_val is not None:
        try:
            longitude = Decimal(str(lng_val))
        except Exception:
            pass

    # 6. Specs & Dimensions
    specs = prop_data.get('specs') if isinstance(prop_data.get('specs'), dict) else {}

    bedrooms = int(specs.get('bedrooms') or data.get('bedrooms') or 1)
    bathrooms = int(specs.get('bathrooms') or data.get('bathrooms') or 1)
    area_sqft = int(specs.get('areaSqFt') or specs.get('area_sqft') or data.get('area_sqft') or 1000)
    parking_spaces = int(specs.get('parkingSpaces') or specs.get('parking_spaces') or data.get('parking_spaces') or 1)

    raw_year = specs.get('yearBuilt') or specs.get('year_built') or data.get('year_built')
    year_built = int(raw_year) if raw_year else 2024
    furnishing = specs.get('furnishing') or data.get('furnishing') or 'Fully Furnished'

    hoa_raw = specs.get('hoaMonthly') or specs.get('hoa_monthly') or data.get('hoa_monthly')
    hoa_monthly = None
    if hoa_raw:
        try:
            hoa_monthly = Decimal(str(hoa_raw))
        except Exception:
            pass

    tax_raw = specs.get('propertyTaxAnnual') or specs.get('property_tax_annual') or data.get('property_tax_annual')
    property_tax_annual = None
    if tax_raw:
        try:
            property_tax_annual = Decimal(str(tax_raw))
        except Exception:
            pass

    # 7. Description & Amenities
    description = prop_data.get('description') or data.get('description') or ''
    amenities = (
        prop_data.get('features') or prop_data.get('amenities') or
        data.get('features') or data.get('amenities') or []
    )
    if isinstance(amenities, str):
        amenities = [a.strip() for a in amenities.split(',') if a.strip()]

    # 8. Media & Gallery
    raw_images = prop_data.get('images') or data.get('images') or []
    if isinstance(raw_images, str):
        raw_images = [raw_images]

    # Save any base64 uploaded files to MEDIA_ROOT and keep remote URLs intact
    images = []
    for idx, img_item in enumerate(raw_images):
        if img_item and isinstance(img_item, str):
            saved = save_base64_image(img_item, f"prop_{idx}")
            if saved:
                images.append(saved)

    raw_image_url = prop_data.get('image_url') or data.get('image_url') or ''
    if raw_image_url:
        image_url = save_base64_image(raw_image_url, "prop_cover")
    elif images and len(images) > 0:
        image_url = images[0]
    else:
        image_url = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"

    video_url = prop_data.get('videoUrl') or prop_data.get('video_url') or data.get('video_url') or ''
    virtual_tour_url = prop_data.get('virtualTourUrl') or prop_data.get('virtual_tour_url') or data.get('virtual_tour_url') or ''

    # 9. Submitter / Owner Details
    agent = prop_data.get('agent') if isinstance(prop_data.get('agent'), dict) else {}
    owner_name = data.get('submitterName') or prop_data.get('owner_name') or data.get('owner_name') or agent.get('name') or ''
    owner_email = data.get('submitterEmail') or prop_data.get('owner_email') or data.get('owner_email') or agent.get('email') or ''
    owner_phone = data.get('submitterPhone') or data.get('owner_phone') or agent.get('phone') or prop_data.get('owner_phone') or ''

    submitter_role = data.get('submitterRole') or 'Listing Owner'
    license_num = data.get('licenseNumber') or prop_data.get('deed_reference') or data.get('deed_reference') or ''
    deed_reference = license_num
    moderator_notes = f"Submitted via Frontend Wizard by {submitter_role} ({owner_name})"
    if license_num and license_num != "N/A":
        moderator_notes += f" | License/Deed Ref: {license_num}"

    currency = prop_data.get('currency') or data.get('currency') or 'USD'

    try:
        prop = Property.objects.create(
            title=title,
            category=category,
            property_category=property_category,
            property_type=property_type,
            price=price,
            currency=currency,
            address=address,
            city=city,
            country=country,
            latitude=latitude,
            longitude=longitude,
            bedrooms=bedrooms,
            bathrooms=bathrooms,
            area_sqft=area_sqft,
            parking_spaces=parking_spaces,
            year_built=year_built,
            furnishing=furnishing,
            hoa_monthly=hoa_monthly,
            property_tax_annual=property_tax_annual,
            description=description,
            amenities=amenities,
            image_url=image_url,
            gallery_images=images,
            video_url=video_url,
            virtual_tour_url=virtual_tour_url,
            deed_reference=deed_reference,
            status='pending',
            badge_type='none',
            is_verified=False,
            is_featured=False,
            moderator_notes=moderator_notes,
            owner_name=owner_name,
            owner_email=owner_email,
            owner_phone=owner_phone,
        )

        # Create PropertyImage rows for inline gallery in Admin
        for idx, img_src in enumerate(images):
            if img_src and isinstance(img_src, str):
                try:
                    PropertyImage.objects.create(
                        property=prop,
                        image_url=img_src[:500],
                        caption=f"{prop.title} Photo {idx + 1}",
                        is_primary=(idx == 0),
                        order=idx
                    )
                except Exception as img_err:
                    print(f"Warning: could not create PropertyImage row {idx}: {img_err}")

        return JsonResponse({
            'success': True,
            'message': f"Listing '{prop.title}' ({prop.get_category_display()}) submitted successfully to the Admin Moderation Queue.",
            'id': prop.id,
            'slug': prop.slug,
            'status': prop.status,
            'category': prop.category,
            'category_display': prop.get_category_display(),
            'admin_url': f'/admin/listings/property/{prop.id}/change/',
            'admin_queue_url': '/admin/listings/property/?status__exact=pending',
            'property': serialize_property(prop),
        }, status=201)
    except Exception as e:
        return JsonResponse({'error': f'Failed to create property in database: {str(e)}'}, status=400)


@csrf_exempt
def property_moderate(request, pk):
    """
    POST /api/properties/<pk>/moderate/
    Moderator approves or rejects a listing.
    SECURITY RESTRICTION: Only authenticated staff/admin can approve or reject listings.
    Public frontend requests are blocked.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed. Use POST.'}, status=405)

    if not (request.user.is_authenticated and request.user.is_staff):
        return JsonResponse({
            'error': 'Forbidden. Listing moderation and approvals are strictly restricted to the official Django Admin Panel (/admin/).',
            'admin_url': '/admin/listings/property/'
        }, status=403)

    try:
        prop = Property.objects.get(pk=pk)
    except Property.DoesNotExist:
        return JsonResponse({'error': 'Property listing not found'}, status=404)

    try:
        data = json.loads(request.body.decode('utf-8'))
    except Exception:
        data = request.POST.dict()

    action = data.get('action')  # 'approve', 'reject', 'verify'
    if action == 'approve':
        prop.status = 'active'
    elif action == 'reject':
        prop.status = 'rejected'
    elif action == 'verify':
        prop.is_verified = True
    else:
        return JsonResponse({'error': 'Invalid action. Choose approve, reject, or verify.'}, status=400)

    if 'moderator_notes' in data:
        prop.moderator_notes = data['moderator_notes']

    prop.save()
    return JsonResponse({
        'success': True,
        'status': prop.status,
        'is_verified': prop.is_verified,
        'message': f'Property {action}d successfully.'
    })


@csrf_exempt
def saved_searches(request):
    """
    GET, POST /api/saved-searches/
    """
    if request.method == 'GET':
        email = request.GET.get('email')
        qs = SavedSearch.objects.all()
        if email:
            qs = qs.filter(user_email=email)
        data = [{
            'id': s.id,
            'name': s.name,
            'email': s.user_email,
            'criteria': s.criteria,
            'alert_frequency': s.alert_frequency,
            'created_at': s.created_at.isoformat()
        } for s in qs]
        return JsonResponse({'results': data})

    elif request.method == 'POST':
        try:
            data = json.loads(request.body.decode('utf-8'))
            search = SavedSearch.objects.create(
                user_email=data.get('email', 'guest@foyedproperty.com'),
                name=data.get('name', 'Custom Search Alert'),
                criteria=data.get('criteria', {}),
                alert_frequency=data.get('frequency', 'instant')
            )
            return JsonResponse({'success': True, 'id': search.id}, status=201)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)

    return JsonResponse({'error': 'Method not allowed'}, status=405)


def serialize_inquiry(inq):
    return {
        'id': inq.id,
        'property_id': inq.property_id,
        'property_title': inq.property_title,
        'property_price': float(inq.property_price) if inq.property_price else None,
        'property_location': inq.property_location,
        'customer_name': inq.customer_name,
        'customer_email': inq.customer_email,
        'customer_phone': inq.customer_phone,
        'tour_type': inq.tour_type,
        'preferred_date': str(inq.preferred_date) if inq.preferred_date else None,
        'preferred_time': inq.preferred_time,
        'message': inq.message,
        'status': inq.status,
        'status_display': inq.get_status_display(),
        'created_at': inq.created_at.isoformat(),
    }


@csrf_exempt
def property_inquiry(request, identifier=None):
    """
    POST /api/inquiries/ or POST /api/properties/<identifier>/inquire/
    Submit a customer inquiry / tour booking for a property.
    GET /api/inquiries/
    List inquiries.
    """
    if request.method == 'GET':
        status = request.GET.get('status')
        qs = PropertyInquiry.objects.all()
        if status:
            qs = qs.filter(status=status)
        results = [serialize_inquiry(i) for i in qs]
        return JsonResponse({'total': qs.count(), 'results': results})

    elif request.method == 'POST':
        try:
            data = json.loads(request.body.decode('utf-8')) if request.body else request.POST.dict()
        except Exception:
            data = request.POST.dict()

        name = data.get('customer_name') or data.get('name')
        email = data.get('customer_email') or data.get('email')
        phone = data.get('customer_phone') or data.get('phone')

        if not name or not phone:
            return JsonResponse({'error': 'Customer name and phone number are required.'}, status=400)

        # Resolve property
        prop_obj = None
        prop_id_param = identifier or data.get('property_id') or data.get('propertyId')
        if prop_id_param:
            try:
                if str(prop_id_param).isdigit():
                    prop_obj = Property.objects.filter(pk=int(prop_id_param)).first()
                else:
                    prop_obj = Property.objects.filter(slug=str(prop_id_param)).first()
            except Exception:
                pass

        # Fallbacks for property details
        prop_title = data.get('property_title') or (prop_obj.title if prop_obj else 'General Property Inquiry')
        prop_price = data.get('property_price') or (prop_obj.price if prop_obj else None)
        if prop_price is not None:
            try:
                prop_price = Decimal(str(prop_price))
            except Exception:
                prop_price = None

        prop_location = data.get('property_location') or (f"{prop_obj.city}, {prop_obj.country}" if prop_obj else '')

        inquiry = PropertyInquiry.objects.create(
            property=prop_obj,
            property_title=prop_title,
            property_price=prop_price,
            property_location=prop_location,
            customer_name=name,
            customer_email=email or '',
            customer_phone=phone,
            tour_type=data.get('tour_type', 'In-Person Tour'),
            preferred_date=data.get('preferred_date') or None,
            preferred_time=data.get('preferred_time', '10:00 AM'),
            message=data.get('message', ''),
            status='new'
        )

        return JsonResponse({
            'success': True,
            'message': f'Thank you, {name}! Your showing request for "{prop_title}" has been received. Our luxury sales desk will contact you shortly.',
            'inquiry': serialize_inquiry(inquiry)
        }, status=201)

    return JsonResponse({'error': 'Method not allowed'}, status=405)
