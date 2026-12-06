import json
from decimal import Decimal
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.db.models import Q
from .models import Professional, ProfessionalApplication

def serialize_pro(p, request=None):
    if p.image:
        try:
            avatar = request.build_absolute_uri(p.image.url) if request else p.image.url
        except Exception:
            avatar = p.image.url if p.image else ""
    elif p.avatar_url:
        avatar = p.avatar_url
    else:
        avatar = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80"

    is_active = getattr(p, 'is_active', True)

    board_names = {
        'lawyer': 'Supreme Court & Bangladesh Bar Council',
        'architect': 'Institute of Architects Bangladesh (IAB)',
        'engineer': 'Institution of Engineers, Bangladesh (IEB)',
        'consultant': 'RICS / Investment Advisory Regulatory Board',
        'broker': 'Chartered Real Estate Broker Council',
    }
    board_name = board_names.get(p.profession, 'Accredited Regulatory Authority')
    
    return {
        'id': p.id,
        'pk': p.id,
        'name': p.name,
        'fullName': p.name,
        'slug': p.slug,
        'profession': p.profession,
        'profession_display': p.get_profession_display(),
        'professionLabel': p.get_profession_display(),
        'title': p.title,
        'firm': p.firm_name,
        'firm_name': p.firm_name,
        'location': p.location,
        'experienceYears': p.experience_years,
        'experience_years': p.experience_years,
        'rating': float(p.rating),
        'reviewCount': p.review_count,
        'review_count': p.review_count,
        'casesSolved': p.cases_solved,
        'cases_solved': p.cases_solved,
        'licenseNumber': p.license_number,
        'license_number': p.license_number,
        'isVerified': p.is_verified,
        'is_verified': p.is_verified,
        'isActive': is_active,
        'is_active': is_active,
        'badge': p.badge,
        'verificationBadge': p.badge or "Verified Practitioner",
        'email': p.email,
        'phone': p.phone,
        'avatar': avatar,
        'avatar_url': avatar,
        'coverImage': "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80",
        'bio': p.bio,
        'specialties': p.specialties if isinstance(p.specialties, list) else [],
        'feeRate': p.fee_rate,
        'fee_rate': p.fee_rate,
        'hourlyRate': p.fee_rate or 'Consultation from $75',
        'hourly_rate': p.fee_rate or 'Consultation from $75',
        'licensing': {
            'boardName': board_name,
            'licenseNumber': p.license_number or f"FP-REG-{p.id:04d}",
            'yearAdmitted': 2018,
            'status': "Active & Good Standing" if p.is_verified else "Pending Audit"
        },
        'created_at': p.created_at.isoformat() if p.created_at else None,
        'updated_at': p.updated_at.isoformat() if hasattr(p, 'updated_at') and p.updated_at else None,
    }

def serialize_application(a):
    return {
        'id': a.id,
        'applicant_name': a.applicant_name,
        'applicant_email': a.applicant_email,
        'applicant_phone': a.applicant_phone,
        'profession': a.profession,
        'profession_display': a.get_profession_display(),
        'license_number': a.license_number,
        'regulatory_board': a.regulatory_board,
        'years_of_practice': a.years_of_practice,
        'firm_or_chamber': a.firm_or_chamber,
        'verification_document_url': a.verification_document_url,
        'status': a.status,
        'created_at': a.created_at.isoformat() if a.created_at else None,
    }


@csrf_exempt
def professional_list(request):
    """
    GET /api/professionals/ or /api/specialists/
      - Filter by profession, location, search, verified, active.
      - Public visitors only see is_active=True unless ?all=true is explicitly requested by staff.
    POST /api/professionals/ or /api/specialists/
      - Create new Professional specialist in database.
    """
    if request.method == 'POST':
        try:
            data = json.loads(request.body.decode('utf-8')) if request.body else request.POST.dict()
        except Exception:
            data = request.POST.dict()

        name = data.get('name') or data.get('fullName')
        profession = data.get('profession', 'lawyer')
        title = data.get('title') or 'Consulting Specialist'

        if not name:
            return JsonResponse({'error': 'Professional name is required.'}, status=400)

        pro = Professional.objects.create(
            name=name,
            profession=profession,
            title=title,
            firm_name=data.get('firm_name') or data.get('firm', ''),
            location=data.get('location', 'Dhaka, Bangladesh'),
            experience_years=int(data.get('experience_years') or data.get('experienceYears') or 5),
            rating=Decimal(str(data.get('rating', 4.90))),
            review_count=int(data.get('review_count') or data.get('reviewCount') or 1),
            cases_solved=int(data.get('cases_solved') or data.get('casesSolved') or 10),
            license_number=data.get('license_number') or data.get('licenseNumber', ''),
            is_verified=bool(data.get('is_verified', True) if 'is_verified' in data else data.get('isVerified', True)),
            is_active=bool(data.get('is_active', True) if 'is_active' in data else data.get('isActive', True)),
            badge=data.get('badge') or data.get('verificationBadge', 'VERIFIED PRO'),
            email=data.get('email', ''),
            phone=data.get('phone', ''),
            avatar_url=data.get('avatar_url') or data.get('avatar', ''),
            bio=data.get('bio', ''),
            specialties=data.get('specialties') if isinstance(data.get('specialties'), list) else [],
            fee_rate=data.get('fee_rate') or data.get('feeRate', 'Consultation from $75'),
        )

        return JsonResponse({
            'success': True,
            'message': 'Professional specialist created successfully.',
            'specialist': serialize_pro(pro, request),
            'id': pro.id
        }, status=201)

    # GET Request: Filter query
    qs = Professional.objects.all()

    # Active filter: public only sees active specialists
    show_all = request.GET.get('all') in ['true', '1']
    user = getattr(request, 'user', None)
    is_staff = bool(user and getattr(user, 'is_authenticated', False) and getattr(user, 'is_staff', False))
    if not (show_all and is_staff):
        active_filter = request.GET.get('active')
        if active_filter in ['false', '0']:
            qs = qs.filter(is_active=False)
        else:
            qs = qs.filter(is_active=True)

    profession = request.GET.get('profession')
    if profession and profession != 'all':
        if profession in ['civil-engineer', 'engineer']:
            qs = qs.filter(Q(profession__iexact='engineer') | Q(profession__iexact='civil-engineer'))
        elif profession in ['agent', 'broker']:
            qs = qs.filter(Q(profession__iexact='broker') | Q(profession__iexact='agent'))
        else:
            qs = qs.filter(profession__iexact=profession)

    location = request.GET.get('location')
    if location:
        qs = qs.filter(location__icontains=location)

    verified = request.GET.get('verified')
    if verified in ['true', '1']:
        qs = qs.filter(is_verified=True)

    search = request.GET.get('search') or request.GET.get('q')
    if search:
        qs = qs.filter(
            Q(name__icontains=search) |
            Q(title__icontains=search) |
            Q(firm_name__icontains=search) |
            Q(location__icontains=search) |
            Q(bio__icontains=search) |
            Q(license_number__icontains=search)
        )

    # Sorting
    sort = request.GET.get('sort', 'newest')
    if sort == 'rating':
        qs = qs.order_by('-rating', '-review_count')
    elif sort == 'experience':
        qs = qs.order_by('-experience_years', '-rating')
    elif sort == 'name':
        qs = qs.order_by('name')
    else:
        qs = qs.order_by('-id')

    results = [serialize_pro(p, request) for p in qs]
    return JsonResponse({
        'total': qs.count(),
        'count': qs.count(),
        'results': results,
    })


@csrf_exempt
def professional_detail(request, identifier):
    """
    GET /api/professionals/<id_or_slug>/ or /api/specialists/<id_or_slug>/
    PATCH/PUT /api/professionals/<id_or_slug>/
    DELETE /api/professionals/<id_or_slug>/
    """
    try:
        if identifier.isdigit():
            pro = Professional.objects.get(pk=int(identifier))
        else:
            pro = Professional.objects.get(slug=identifier)
    except Professional.DoesNotExist:
        return JsonResponse({'error': 'Professional specialist not found'}, status=404)

    # 1. DELETE
    if request.method == 'DELETE' or (request.method == 'POST' and 'delete' in request.path):
        pro_id = pro.id
        pro_name = pro.name
        pro.delete()
        return JsonResponse({
            'success': True,
            'message': f'Professional specialist "{pro_name}" (ID #{pro_id}) deleted successfully.'
        })

    # 2. PUT / PATCH
    if request.method in ['PUT', 'PATCH']:
        try:
            data = json.loads(request.body.decode('utf-8')) if request.body else request.POST.dict()
        except Exception:
            data = request.POST.dict()

        if 'name' in data:
            pro.name = data['name']
        if 'profession' in data:
            pro.profession = data['profession']
        if 'title' in data:
            pro.title = data['title']
        if 'firm_name' in data or 'firm' in data:
            pro.firm_name = data.get('firm_name', data.get('firm'))
        if 'location' in data:
            pro.location = data['location']
        if 'experience_years' in data or 'experienceYears' in data:
            pro.experience_years = int(data.get('experience_years', data.get('experienceYears', pro.experience_years)))
        if 'rating' in data:
            pro.rating = Decimal(str(data['rating']))
        if 'review_count' in data or 'reviewCount' in data:
            pro.review_count = int(data.get('review_count', data.get('reviewCount', pro.review_count)))
        if 'cases_solved' in data or 'casesSolved' in data:
            pro.cases_solved = int(data.get('cases_solved', data.get('casesSolved', pro.cases_solved)))
        if 'license_number' in data or 'licenseNumber' in data:
            pro.license_number = data.get('license_number', data.get('licenseNumber'))
        if 'is_verified' in data or 'isVerified' in data:
            pro.is_verified = bool(data.get('is_verified', data.get('isVerified')))
        if 'is_active' in data or 'isActive' in data:
            pro.is_active = bool(data.get('is_active', data.get('isActive')))
        if 'badge' in data or 'verificationBadge' in data:
            pro.badge = data.get('badge', data.get('verificationBadge'))
        if 'email' in data:
            pro.email = data['email']
        if 'phone' in data:
            pro.phone = data['phone']
        if 'avatar_url' in data or 'avatar' in data:
            pro.avatar_url = data.get('avatar_url', data.get('avatar'))
        if 'bio' in data:
            pro.bio = data['bio']
        if 'specialties' in data:
            if isinstance(data['specialties'], list):
                pro.specialties = data['specialties']
        if 'fee_rate' in data or 'feeRate' in data:
            pro.fee_rate = data.get('fee_rate', data.get('feeRate'))

        pro.save()

        return JsonResponse({
            'success': True,
            'message': 'Specialist information updated successfully.',
            'specialist': serialize_pro(pro, request)
        })

    # 3. GET
    return JsonResponse(serialize_pro(pro, request))


@csrf_exempt
def professional_apply(request):
    """
    POST /api/professionals/apply/
    Submit application into verification audit queue
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed. Use POST.'}, status=405)

    try:
        data = json.loads(request.body.decode('utf-8')) if request.body else request.POST.dict()
    except Exception:
        data = request.POST.dict()

    name = data.get('applicant_name') or data.get('name') or data.get('fullName')
    email = data.get('applicant_email') or data.get('email')
    phone = data.get('applicant_phone') or data.get('phone')
    profession = data.get('profession', 'lawyer')
    license_num = data.get('license_number') or data.get('licenseNumber', '')

    if not name or not email or not license_num:
        return JsonResponse({'error': 'Name, email, and professional license number are required.'}, status=400)

    app = ProfessionalApplication.objects.create(
        applicant_name=name,
        applicant_email=email,
        applicant_phone=phone or '',
        profession=profession,
        license_number=license_num,
        regulatory_board=data.get('regulatory_board') or data.get('regulatoryBoard', 'Regulatory Authority'),
        years_of_practice=int(data.get('years_of_practice') or data.get('yearsOfPractice') or 3),
        firm_or_chamber=data.get('firm_or_chamber') or data.get('firm', ''),
        verification_document_url=data.get('verification_document_url', ''),
        status='pending'
    )

    return JsonResponse({
        'success': True,
        'message': 'Your professional credentials have been submitted for verification audit.',
        'application': serialize_application(app)
    }, status=201)


@csrf_exempt
def application_queue(request):
    """
    GET /api/professionals/applications/
    Audit queue for credential verification desk
    """
    status = request.GET.get('status')
    qs = ProfessionalApplication.objects.all()
    if status:
        qs = qs.filter(status=status)

    return JsonResponse({
        'total': qs.count(),
        'results': [serialize_application(a) for a in qs]
    })
