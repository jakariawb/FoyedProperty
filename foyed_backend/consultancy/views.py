import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import ConsultancyService, ConsultationRequest

def serialize_service(s):
    return {
        'id': s.id,
        'title': s.title,
        'slug': s.slug,
        'track': s.track,
        'track_display': s.get_track_display(),
        'tagline': s.tagline,
        'description': s.description,
        'pricing': s.pricing,
        'turnaround_time': s.turnaround_time,
        'deliverables': s.deliverables,
        'icon': s.icon,
        'badge': s.badge,
        'is_active': s.is_active,
        'order': s.order,
    }

def serialize_request(r):
    return {
        'id': r.id,
        'service_id': r.service_id,
        'service_name': r.service_name or (r.service.title if r.service else 'General'),
        'client_name': r.client_name,
        'client_email': r.client_email,
        'client_phone': r.client_phone,
        'property_location': r.property_location,
        'preferred_date': str(r.preferred_date) if r.preferred_date else '',
        'preferred_time': r.preferred_time,
        'meeting_mode': r.meeting_mode,
        'meeting_mode_display': r.get_meeting_mode_display(),
        'deed_numbers': r.deed_numbers,
        'notes': r.notes,
        'assigned_consultant': r.assigned_consultant,
        'status': r.status,
        'status_display': r.get_status_display(),
        'created_at': r.created_at.isoformat(),
    }


def service_list(request):
    """
    GET /api/consultancy/services/
    """
    track = request.GET.get('track')
    qs = ConsultancyService.objects.filter(is_active=True)
    if track:
        qs = qs.filter(track__iexact=track)

    services = [serialize_service(s) for s in qs]
    return JsonResponse({
        'count': len(services),
        'results': services,
    })


def service_detail(request, slug):
    """
    GET /api/consultancy/services/<slug>/
    """
    try:
        service = ConsultancyService.objects.get(slug=slug)
    except ConsultancyService.DoesNotExist:
        return JsonResponse({'error': 'Consultancy service track not found'}, status=404)

    return JsonResponse(serialize_service(service))


@csrf_exempt
def consultation_requests(request):
    """
    GET: list all consultation requests (admin / portal view)
    POST: client submits new consultation appointment booking
    """
    if request.method == 'GET':
        status = request.GET.get('status')
        qs = ConsultationRequest.objects.all()
        if status:
            qs = qs.filter(status=status)
        results = [serialize_request(r) for r in qs]
        return JsonResponse({'total': qs.count(), 'results': results})

    elif request.method == 'POST':
        try:
            data = json.loads(request.body.decode('utf-8')) if request.body else request.POST.dict()
        except Exception:
            data = request.POST.dict()

        client_name = data.get('client_name') or data.get('name') or data.get('fullName')
        client_email = data.get('client_email') or data.get('email')
        client_phone = data.get('client_phone') or data.get('phone')

        if not client_name or not client_phone:
            return JsonResponse({'error': 'Client name and phone number are required.'}, status=400)

        service_id = data.get('service_id')
        service_obj = None
        if service_id:
            try:
                if str(service_id).isdigit():
                    service_obj = ConsultancyService.objects.filter(pk=int(service_id)).first()
                else:
                    service_obj = ConsultancyService.objects.filter(slug=str(service_id)).first()
            except Exception:
                pass

        pref_date = data.get('preferred_date') or data.get('preferredDate') or None
        pref_time = data.get('preferred_time') or data.get('preferredTimeSlot') or ''
        prop_loc = data.get('property_location') or data.get('propertyAddress') or ''
        notes_text = data.get('notes') or data.get('specificNeeds') or ''
        mode = data.get('meeting_mode') or data.get('preferredContact') or 'virtual'
        if 'Virtual' in mode or 'video' in mode.lower():
            mode = 'virtual'
        elif 'Office' in mode or 'Person' in mode:
            mode = 'office'
        elif 'On-Site' in mode or 'Inspection' in mode:
            mode = 'onsite'

        assigned_c = data.get('assigned_consultant') or data.get('assigned_specialist_name') or ''
        req_obj = ConsultationRequest.objects.create(
            service=service_obj,
            service_name=data.get('service_name') or data.get('serviceName') or (service_obj.title if service_obj else 'General Advisory'),
            client_name=client_name,
            client_email=client_email or '',
            client_phone=client_phone,
            property_location=prop_loc,
            preferred_date=pref_date,
            preferred_time=pref_time,
            meeting_mode=mode,
            deed_numbers=data.get('deed_numbers', ''),
            assigned_consultant=assigned_c,
            notes=notes_text,
            status='new',
        )

        return JsonResponse({
            'success': True,
            'message': 'Consultation request submitted successfully. Our advisory desk will contact you within 2 business hours.',
            'request': serialize_request(req_obj),
        }, status=201)

    return JsonResponse({'error': 'Method not allowed'}, status=405)


@csrf_exempt
def schedule_request(request, pk):
    """
    POST/PATCH /api/consultancy/requests/<pk>/schedule/
    Admin schedules an appointment or changes status/assigns consultant
    """
    if request.method not in ['POST', 'PATCH']:
        return JsonResponse({'error': 'Method not allowed'}, status=405)

    try:
        req_obj = ConsultationRequest.objects.get(pk=pk)
    except ConsultationRequest.DoesNotExist:
        return JsonResponse({'error': 'Request not found'}, status=404)

    try:
        data = json.loads(request.body.decode('utf-8'))
    except Exception:
        data = request.POST.dict()

    if 'status' in data:
        req_obj.status = data['status']
    if 'assigned_consultant' in data:
        req_obj.assigned_consultant = data['assigned_consultant']
    if 'admin_notes' in data:
        req_obj.admin_notes = data['admin_notes']
    if 'preferred_date' in data and data['preferred_date']:
        req_obj.preferred_date = data['preferred_date']

    req_obj.save()

    return JsonResponse({
        'success': True,
        'message': f'Consultation #{pk} updated successfully.',
        'request': serialize_request(req_obj),
    })


@csrf_exempt
def delete_request(request, pk):
    """
    DELETE / POST /api/consultancy/requests/<pk>/delete/
    """
    if request.method not in ['DELETE', 'POST']:
        return JsonResponse({'error': 'Method not allowed. Use DELETE or POST.'}, status=405)

    try:
        req_obj = ConsultationRequest.objects.get(pk=pk)
    except ConsultationRequest.DoesNotExist:
        return JsonResponse({'error': 'Request not found'}, status=404)

    client_name = req_obj.client_name
    req_obj.delete()
    return JsonResponse({
        'success': True,
        'message': f'Consultation request for "{client_name}" (ID #{pk}) deleted successfully.'
    })
