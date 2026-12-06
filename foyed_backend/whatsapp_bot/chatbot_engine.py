import re
import datetime
from django.utils import timezone
from .models import WhatsAppCustomer, WhatsAppMessage
from .cloud_api import send_text_message, send_interactive_buttons, mark_message_as_read
from consultancy.models import ConsultancyService, ConsultationRequest
from listings.models import Property

def normalize_text(text):
    return (text or "").strip().lower()


def get_or_create_customer(from_phone, profile_name=""):
    clean_phone = "".join([c for c in str(from_phone) if c.isdigit()])
    customer, created = WhatsAppCustomer.objects.get_or_create(
        phone_number=clean_phone,
        defaults={
            'profile_name': profile_name,
            'status': 'bot_active'
        }
    )
    if profile_name and not customer.profile_name:
        customer.profile_name = profile_name
        customer.save(update_fields=['profile_name'])
    
    customer.last_interaction_at = timezone.now()
    customer.save(update_fields=['last_interaction_at'])
    return customer


def log_whatsapp_message(customer, direction, body, message_type='text', message_id=None, sender_type='bot', status='received', raw_payload=None):
    return WhatsAppMessage.objects.create(
        customer=customer,
        direction=direction,
        message_id=message_id,
        message_type=message_type,
        body=body,
        status=status,
        sender_type=sender_type,
        raw_payload=raw_payload or {}
    )


def handle_incoming_message(from_phone, incoming_text, message_id=None, profile_name="", raw_payload=None):
    """
    Primary Entry Point for incoming WhatsApp messages.
    1. Records inbound message.
    2. Runs conversational NLP & state machine.
    3. Dispatches automated response.
    4. Records outbound message.
    """
    customer = get_or_create_customer(from_phone, profile_name)
    
    # 1. Log Inbound Message
    log_whatsapp_message(
        customer=customer,
        direction='inbound',
        body=incoming_text,
        message_id=message_id,
        sender_type='customer',
        status='received',
        raw_payload=raw_payload
    )

    # Mark as read in Meta
    if message_id:
        mark_message_as_read(message_id)

    # 2. Check if a human agent is currently handling this customer
    if customer.status == 'human_agent':
        norm = normalize_text(incoming_text)
        if norm in ['bot', 'ai', 'menu', 'restart', 'help']:
            customer.status = 'bot_active'
            customer.context_state = 'idle'
            customer.save(update_fields=['status', 'context_state'])
            reply = "🤖 *AI Concierge Re-activated*\nHow may I assist you today?"
            send_text_message(customer.phone_number, reply)
            log_whatsapp_message(customer, 'outbound', reply, sender_type='bot', status='sent')
            return reply
        else:
            # Human agent is engaged; do not interrupt with automated bot replies
            return "Human agent handling"

    # 3. Process message through Conversational State Machine & NLP Engine
    response_text, buttons = process_customer_turn(customer, incoming_text)

    # 4. Dispatch outbound reply
    if buttons:
        res = send_interactive_buttons(customer.phone_number, response_text, buttons)
    else:
        res = send_text_message(customer.phone_number, response_text)

    # 5. Log Outbound Message
    outbound_msg_id = None
    if res.get('messages'):
        outbound_msg_id = res['messages'][0].get('id')
    
    log_whatsapp_message(
        customer=customer,
        direction='outbound',
        body=response_text,
        message_id=outbound_msg_id,
        message_type='interactive' if buttons else 'text',
        sender_type='bot',
        status='sent' if res.get('success') else 'failed',
        raw_payload=res
    )

    return response_text


def process_customer_turn(customer, text):
    """
    NLP Intent Classifier & State Machine.
    Returns (response_text, optional_buttons_list)
    """
    raw_text = (text or "").strip()
    norm = normalize_text(raw_text)
    state = customer.context_state or 'idle'
    data = customer.context_data or {}

    # Global Quick Reset
    if norm in ['menu', 'start', 'home', 'reset', 'cancel']:
        customer.context_state = 'idle'
        customer.context_data = {}
        customer.save(update_fields=['context_state', 'context_data'])
        return get_welcome_menu(customer)

    # Handover to Human Agent
    if any(k in norm for k in ['agent', 'human', 'support', 'talk to person', 'representative', 'call me', 'manush']):
        customer.status = 'needs_human'
        customer.context_state = 'idle'
        customer.save(update_fields=['status', 'context_state'])
        msg = (
            "🤝 *Human Support Handover Initiated*\n\n"
            "I have transferred your conversation to our senior advisory team.\n"
            f"• Reference Ticket: *#WA-{customer.id}*\n"
            "• Typically replies within a few minutes during business hours.\n\n"
            "A licensed specialist will reply to you directly in this chat."
        )
        return msg, None

    # Status Tracking Intent
    if 'status' in norm or 'track' in norm or 'amar request' in norm:
        return handle_status_check(customer, raw_text)

    # Active State Machine Processing
    if state != 'idle':
        return handle_multiturn_booking(customer, raw_text, state, data)

    # Intent Classification for Idle state
    # 1. Booking Intent (Checked before general lists so "Book Land Advisory" initiates booking)
    if any(k in norm for k in ['book', 'hire', 'appointment', 'consultation request', 'schedule', 'dorkar']):
        return start_booking_flow(customer, raw_text)

    # 2. Services Inquiry
    if any(k in norm for k in ['service', 'consultancy', 'advisory', 'vetting', 'valuation', 'deed', 'khatian', 'seba']):
        return handle_services_inquiry()

    # 3. Properties Inquiry
    if any(k in norm for k in ['property', 'properties', 'flat', 'apartment', 'house', 'plot', 'land for sale', 'buy', 'rent', 'bari']):
        return handle_properties_inquiry()

    # 4. Greeting Intent
    if any(norm == g or norm.startswith(g + ' ') for g in ['hi', 'hello', 'hey', 'salam', 'assalamu alaikum', 'hola', 'bhai']):
        return get_welcome_menu(customer)

    # 5. Fallback with Smart Guidance
    return get_smart_fallback(customer)


def get_welcome_menu(customer):
    name = customer.profile_name or "Valued Client"
    msg = (
        f"🏛️ *Welcome to FoyedProperty International*, {name}!\n\n"
        "I am your automated AI Concierge. I can instantly assist you with:\n"
        "• 📑 *Consultancy Services* (Valuation, Title Vetting, Deed Audit)\n"
        "• 🏛️ *Prime Properties* (Exclusive Flats, Commercial, Land)\n"
        "• 📅 *Book an Advisory Session*\n"
        "• 🔍 *Check Request Status*\n"
        "• 👨‍💼 *Talk to Human Support*\n\n"
        "Reply with a choice or type what you are looking for."
    )
    buttons = [
        {"id": "btn_services", "title": "📑 View Services"},
        {"id": "btn_properties", "title": "🏛️ Browse Homes"},
        {"id": "btn_book", "title": "📅 Book Advisory"}
    ]
    return msg, buttons


def handle_services_inquiry():
    services = ConsultancyService.objects.filter(is_active=True).order_by('order')[:6]
    if not services.exists():
        return "Our advisory tracks are currently undergoing scheduled maintenance. Please reply *Agent* to speak with our desk.", None

    lines = ["📑 *FoyedProperty Specialized Advisory Services:*\n"]
    for idx, s in enumerate(services, 1):
        lines.append(f"*{idx}. {s.title}*")
        lines.append(f"   • Fee: {s.pricing}")
        lines.append(f"   • Delivery: {s.turnaround_time}")
        lines.append(f"   • Scope: {s.tagline or s.description[:60]}...\n")

    lines.append("👉 *To book a consultation*, simply reply with *Book 1* (or service name) or click below:")
    buttons = [
        {"id": "btn_book_now", "title": "📅 Book a Service"},
        {"id": "btn_properties", "title": "🏛️ Browse Homes"},
        {"id": "btn_human", "title": "👨‍💼 Human Agent"}
    ]
    return "\n".join(lines), buttons


def handle_properties_inquiry():
    props = Property.objects.filter(status='active').order_by('-is_featured', '-created_at')[:4]
    if not props.exists():
        return "No public properties are listed right now. Please reply *Agent* for confidential private showings.", None

    lines = ["🏛️ *Featured Prime Real Estate Listings:*\n"]
    for idx, p in enumerate(props, 1):
        price_fmt = f"${p.price:,.0f}" if p.price else "Upon Request"
        loc_str = f"{p.city}, {p.country}" if p.city and p.country else (p.address or "Prime Location")
        lines.append(f"*{idx}. {p.title}*")
        lines.append(f"   • Price: *{price_fmt}* ({p.get_category_display()})")
        lines.append(f"   • Location: {loc_str}")
        lines.append(f"   • Specs: {p.bedrooms} Beds • {p.bathrooms} Baths • {p.area_sqft} sqft\n")

    lines.append("👉 For private showings or full documentation vetting, reply *Book Consultation*.")
    buttons = [
        {"id": "btn_services", "title": "📑 Advisory Services"},
        {"id": "btn_book", "title": "📅 Book Showing"},
        {"id": "btn_human", "title": "👨‍💼 Human Agent"}
    ]
    return "\n".join(lines), buttons


def start_booking_flow(customer, text):
    """Initiates multi-step consultation booking flow."""
    # Check if a specific service was mentioned in text
    services = list(ConsultancyService.objects.filter(is_active=True))
    matched_service = None

    norm = normalize_text(text)
    # Check by number (e.g. "book 1", "book 2")
    num_match = re.search(r'book\s*(\d+)', norm)
    if num_match:
        idx = int(num_match.group(1)) - 1
        if 0 <= idx < len(services):
            matched_service = services[idx]
    
    if not matched_service:
        for s in services:
            if s.title.lower() in norm or s.track.lower() in norm:
                matched_service = s
                break

    data = {}
    if matched_service:
        data['service_id'] = matched_service.id
        data['service_name'] = matched_service.title
        customer.context_state = 'booking_name'
        customer.context_data = data
        customer.save(update_fields=['context_state', 'context_data'])

        suggested_name = customer.profile_name or ""
        msg = (
            f"📅 *Booking: {matched_service.title}*\n\n"
            "Please tell us your *Full Name* for the official reservation dossier."
        )
        if suggested_name:
            msg += f"\n(Or reply *'yes'* to use *{suggested_name}*)"
        return msg, None
    else:
        customer.context_state = 'booking_service'
        customer.context_data = data
        customer.save(update_fields=['context_state', 'context_data'])

        lines = ["📅 *Schedule an Advisory Consultation*\n\nWhich service track do you require?\n"]
        for idx, s in enumerate(services[:5], 1):
            lines.append(f"{idx}. {s.title} ({s.pricing})")
        lines.append("\nReply with the number (e.g. *1*) or service title.")
        return "\n".join(lines), None


def handle_multiturn_booking(customer, text, state, data):
    raw_text = text.strip()
    norm = normalize_text(raw_text)

    # 1. Step: Selecting Service
    if state == 'booking_service':
        services = list(ConsultancyService.objects.filter(is_active=True))
        matched = None
        if raw_text.isdigit():
            idx = int(raw_text) - 1
            if 0 <= idx < len(services):
                matched = services[idx]
        if not matched:
            for s in services:
                if s.title.lower() in norm or s.track.lower() in norm:
                    matched = s
                    break

        if not matched:
            return "Please choose a valid service number (e.g. *1*, *2*) or type *Cancel* to return to the main menu.", None

        data['service_id'] = matched.id
        data['service_name'] = matched.title
        customer.context_state = 'booking_name'
        customer.context_data = data
        customer.save(update_fields=['context_state', 'context_data'])

        suggested = customer.profile_name or ""
        msg = f"Selected: *{matched.title}*\n\nWhat is your *Full Name*?"
        if suggested:
            msg += f" (Reply *'yes'* to use *{suggested}*)"
        return msg, None

    # 2. Step: Collecting Client Name
    if state == 'booking_name':
        client_name = customer.profile_name if norm in ['yes', 'y', 'ok', 'ha'] and customer.profile_name else raw_text
        if len(client_name) < 2:
            return "Please enter a valid full name.", None

        data['client_name'] = client_name
        customer.context_state = 'booking_email'
        customer.context_data = data
        customer.save(update_fields=['context_state', 'context_data'])
        return f"Thank you, *{client_name}*.\n\nPlease provide your *Email Address* for official confirmation and case file delivery:", None

    # 3. Step: Collecting Email
    if state == 'booking_email':
        email_match = re.search(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', raw_text)
        if not email_match:
            return "Please enter a valid email address (e.g. *name@gmail.com*).", None

        email = email_match.group(0).lower()
        data['client_email'] = email
        customer.email = email
        customer.context_state = 'booking_location_notes'
        customer.context_data = data
        customer.save(update_fields=['email', 'context_state', 'context_data'])
        return "Received.\n\nPlease describe the *Property Location / Khatian / Deed reference* or brief summary of your inquiry:", None

    # 4. Step: Collecting Property Location & Notes
    if state == 'booking_location_notes':
        data['notes'] = raw_text
        customer.context_state = 'booking_date'
        customer.context_data = data
        customer.save(update_fields=['context_state', 'context_data'])
        return "Got it.\n\nWhat is your *Preferred Appointment Date*? (e.g. *YYYY-MM-DD* or *tomorrow*, *next Monday*):", None

    # 5. Step: Collecting Date & Finalizing Request
    if state == 'booking_date':
        # Parse date gracefully
        pref_date = None
        date_match = re.search(r'(\d{4})-(\d{1,2})-(\d{1,2})', raw_text)
        if date_match:
            try:
                pref_date = datetime.date(int(date_match.group(1)), int(date_match.group(2)), int(date_match.group(3)))
            except ValueError:
                pass
        if not pref_date:
            if 'tomorrow' in norm:
                pref_date = timezone.now().date() + datetime.timedelta(days=1)
            else:
                pref_date = timezone.now().date() + datetime.timedelta(days=3)

        service_id = data.get('service_id')
        service_obj = ConsultancyService.objects.filter(id=service_id).first() if service_id else None

        # Prevent duplicate submissions: Check if same phone and service submitted in last 15 mins
        recent_cutoff = timezone.now() - datetime.timedelta(minutes=15)
        duplicate = ConsultationRequest.objects.filter(
            client_phone=customer.phone_number,
            service=service_obj,
            created_at__gte=recent_cutoff
        ).first()

        if duplicate:
            req_id = duplicate.id
            created_new = False
        else:
            req = ConsultationRequest.objects.create(
                service=service_obj,
                service_name=data.get('service_name', 'General Advisory'),
                client_name=data.get('client_name', customer.profile_name or 'WhatsApp Client'),
                client_email=data.get('client_email', customer.email or 'whatsapp_client@foyedproperty.com'),
                client_phone=customer.phone_number,
                property_location=data.get('notes', '')[:250],
                preferred_date=pref_date,
                preferred_time="10:00 AM - 12:00 PM",
                meeting_mode="virtual",
                notes=f"[Automated WhatsApp Booking]\nDetails: {data.get('notes', 'N/A')}",
                status='new'
            )
            req_id = req.id
            created_new = True

        # Clear state
        customer.context_state = 'idle'
        customer.context_data = {}
        customer.save(update_fields=['context_state', 'context_data'])

        ack_title = "✅ *Consultation Booking Confirmed!*" if created_new else "ℹ️ *Existing Request Found*"
        msg = (
            f"{ack_title}\n\n"
            f"• *Request Reference:* #CR-{req_id}\n"
            f"• *Track:* {data.get('service_name')}\n"
            f"• *Client:* {data.get('client_name')}\n"
            f"• *Target Date:* {pref_date.strftime('%B %d, %Y')}\n"
            f"• *Status:* 🟡 New / Assigned to Review Desk\n\n"
            "Our executive concierge has registered your dossier in the central portal. "
            "You can type *Status* at any time to track updates."
        )
        buttons = [
            {"id": "btn_status", "title": "🔍 Track Status"},
            {"id": "btn_services", "title": "📑 Other Services"},
            {"id": "btn_human", "title": "👨‍💼 Speak with Agent"}
        ]
        return msg, buttons

    # Default fallback inside state machine
    customer.context_state = 'idle'
    customer.save(update_fields=['context_state'])
    return get_welcome_menu(customer)


def handle_status_check(customer, text):
    """Retrieves live Consultation Requests for this customer."""
    clean_phone = customer.phone_number.replace('+', '').strip()
    last_10 = clean_phone[-10:] if len(clean_phone) >= 10 else clean_phone

    # Check if a specific ID was given (e.g. "status 5" or "#5")
    id_match = re.search(r'#?(\d+)', text)
    if id_match:
        target_id = int(id_match.group(1))
        req = ConsultationRequest.objects.filter(id=target_id).first()
        if req and (clean_phone in req.client_phone or last_10 in req.client_phone):
            status_display = dict(ConsultationRequest.STATUS_CHOICES).get(req.status, req.status.title())
            msg = (
                f"📋 *Consultation Request #CR-{req.id}*\n\n"
                f"• *Service Track:* {req.service_name or (req.service.title if req.service else 'General')}\n"
                f"• *Status:* *{status_display.upper()}*\n"
                f"• *Client:* {req.client_name}\n"
                f"• *Preferred Date:* {req.preferred_date or 'To be confirmed'}\n"
                f"• *Consultant:* {req.assigned_consultant or 'Assigning specialist...'}\n"
                f"• *Updated:* {req.updated_at.strftime('%Y-%m-%d %H:%M')}"
            )
            return msg, None

    # Search all requests matching phone
    requests = ConsultationRequest.objects.filter(
        client_phone__icontains=last_10
    ).order_by('-created_at')[:4]

    if not requests.exists():
        return (
            "🔍 *No Active Requests Found*\n\n"
            f"We could not locate any consultation requests linked to *{customer.phone_number}*.\n\n"
            "To schedule a certified appraisal or deed vetting, reply *Book Consultation*.",
            [{"id": "btn_book", "title": "📅 Book Consultation"}]
        )

    lines = [f"📋 *Your Active Requests ({requests.count()} found):*\n"]
    for r in requests:
        status_display = dict(ConsultationRequest.STATUS_CHOICES).get(r.status, r.status.title())
        date_str = r.preferred_date.strftime('%b %d') if r.preferred_date else 'Pending'
        lines.append(f"• *#CR-{r.id}:* {r.service_name or 'Advisory'}")
        lines.append(f"  Status: *{status_display}* (Target: {date_str})")
        if r.assigned_consultant:
            lines.append(f"  Specialist: {r.assigned_consultant}")
        lines.append("")

    lines.append("For urgent adjustments, reply *Agent* to speak with your assigned advisor.")
    return "\n".join(lines), None


def get_smart_fallback(customer):
    msg = (
        "I didn't quite catch that. Here is what I can do for you right now:\n\n"
        "• Reply *1* or *Services* for Advisory Tracks\n"
        "• Reply *2* or *Properties* to view Homes & Plots\n"
        "• Reply *3* or *Book* to schedule a consultation\n"
        "• Reply *Status* to track your existing requests\n"
        "• Reply *Agent* to speak with our human support desk"
    )
    buttons = [
        {"id": "btn_services", "title": "📑 View Services"},
        {"id": "btn_properties", "title": "🏛️ Browse Homes"},
        {"id": "btn_human", "title": "👨‍💼 Human Agent"}
    ]
    return msg, buttons
