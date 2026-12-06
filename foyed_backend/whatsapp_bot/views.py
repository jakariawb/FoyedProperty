import json
import logging
import urllib.parse
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.conf import settings
from .models import WhatsAppCustomer, WhatsAppMessage
from .cloud_api import get_whatsapp_config, send_text_message
from .chatbot_engine import handle_incoming_message, log_whatsapp_message

logger = logging.getLogger('whatsapp_bot')

@csrf_exempt
def whatsapp_webhook(request):
    """
    Official Meta WhatsApp Cloud API Webhook.
    GET: Webhook verification challenge during setup in Meta App Dashboard.
    POST: Inbound events (messages, button clicks, delivery receipts).
    """
    config = get_whatsapp_config()

    # 1. Verification Challenge (GET)
    if request.method == "GET":
        mode = request.GET.get("hub.mode")
        verify_token = request.GET.get("hub.verify_token")
        challenge = request.GET.get("hub.challenge")

        expected_token = config['verify_token']
        if mode == "subscribe" and verify_token == expected_token:
            logger.info("[WhatsApp Webhook] Verification successful.")
            return HttpResponse(challenge, content_type="text/plain", status=200)
        
        logger.warning(f"[WhatsApp Webhook] Verification token mismatch. Got: {verify_token}, Expected: {expected_token}")
        return HttpResponse("Verification token mismatch", status=403)

    # 2. Event Ingestion (POST)
    if request.method == "POST":
        try:
            body_unicode = request.body.decode('utf-8')
            payload = json.loads(body_unicode)
        except Exception as e:
            logger.error(f"[WhatsApp Webhook] Invalid JSON payload: {e}")
            return JsonResponse({"error": "Invalid JSON"}, status=400)

        # Iterate over Meta webhook entries
        for entry in payload.get("entry", []):
            for change in entry.get("changes", []):
                value = change.get("value", {})

                # Handle Delivery & Read Statuses
                for status_item in value.get("statuses", []):
                    wamid = status_item.get("id")
                    st = status_item.get("status")  # sent, delivered, read, failed
                    if wamid:
                        WhatsAppMessage.objects.filter(message_id=wamid).update(status=st)

                # Handle Incoming Messages
                contacts = value.get("contacts", [])
                profile_name = ""
                if contacts and isinstance(contacts, list):
                    profile_name = contacts[0].get("profile", {}).get("name", "")

                for msg in value.get("messages", []):
                    from_phone = msg.get("from")
                    msg_id = msg.get("id")
                    msg_type = msg.get("type", "text")
                    
                    incoming_body = ""
                    if msg_type == "text":
                        incoming_body = msg.get("text", {}).get("body", "")
                    elif msg_type == "interactive":
                        interactive = msg.get("interactive", {})
                        if interactive.get("type") == "button_reply":
                            incoming_body = interactive.get("button_reply", {}).get("title", "")
                        elif interactive.get("type") == "list_reply":
                            incoming_body = interactive.get("list_reply", {}).get("title", "")
                    elif msg_type == "button":
                        incoming_body = msg.get("button", {}).get("text", "")
                    else:
                        incoming_body = f"[{msg_type.upper()} Attachment]"

                    if from_phone and incoming_body:
                        logger.info(f"[WhatsApp Webhook] Received from {from_phone} ({profile_name}): {incoming_body}")
                        handle_incoming_message(
                            from_phone=from_phone,
                            incoming_text=incoming_body,
                            message_id=msg_id,
                            profile_name=profile_name,
                            raw_payload=msg
                        )

        return JsonResponse({"status": "EVENT_RECEIVED"}, status=200)

    return HttpResponse("Method not allowed", status=405)


@csrf_exempt
def whatsapp_admin_reply(request):
    """
    Dedicated endpoint for administrators to dispatch a live WhatsApp reply directly
    to a customer from the Django Admin Panel or Dashboard.
    """
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    # Basic authorization check: Django session or Authorization header
    if not (request.user and request.user.is_staff):
        # Allow checking Authorization Bearer token as fallback
        auth_header = request.headers.get("Authorization", "")
        if not auth_header:
            return JsonResponse({"error": "Staff permission required"}, status=403)

    try:
        data = json.loads(request.body.decode('utf-8'))
    except Exception:
        return JsonResponse({"error": "Invalid JSON"}, status=400)

    customer_id = data.get("customer_id")
    reply_text = (data.get("message") or "").strip()

    if not customer_id or not reply_text:
        return JsonResponse({"error": "customer_id and message are required fields."}, status=400)

    customer = WhatsAppCustomer.objects.filter(id=customer_id).first()
    if not customer:
        return JsonResponse({"error": "Customer not found."}, status=404)

    # Dispatch to customer via WhatsApp Cloud API
    res = send_text_message(customer.phone_number, reply_text)
    
    outbound_id = None
    if res.get("messages"):
        outbound_id = res["messages"][0].get("id")

    # Record message in database
    msg = log_whatsapp_message(
        customer=customer,
        direction='outbound',
        body=reply_text,
        message_id=outbound_id,
        sender_type='human_agent',
        status='sent' if res.get('success') else 'failed',
        raw_payload=res
    )

    # Set customer status to human_agent so bot stops auto-interrupting
    customer.status = 'human_agent'
    customer.assigned_agent = request.user if (request.user and request.user.is_authenticated) else None
    customer.save(update_fields=['status', 'assigned_agent'])

    return JsonResponse({
        "success": True,
        "message_id": msg.id,
        "body": reply_text,
        "status": msg.status,
        "customer_status": customer.status
    })


def whatsapp_public_config(request):
    """
    Returns public WhatsApp connection details for the website floating button.
    """
    config = get_whatsapp_config()
    clean_phone = "".join([c for c in config['business_phone'] if c.isdigit()])
    welcome_msg = "Hello FoyedProperty! I would like to inquire about real estate properties and advisory services."
    
    encoded_text = urllib.parse.quote(welcome_msg)
    wa_url = f"https://wa.me/{clean_phone}?text={encoded_text}"

    return JsonResponse({
        "platform": "FoyedProperty WhatsApp Concierge",
        "business_phone_display": config['business_phone'],
        "business_phone_clean": clean_phone,
        "default_welcome_text": welcome_msg,
        "wa_direct_url": wa_url,
        "is_live_configured": config['is_live']
    })
