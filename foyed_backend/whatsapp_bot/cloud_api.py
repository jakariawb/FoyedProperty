import json
import logging
import uuid
import urllib.request
import urllib.error
from django.conf import settings

logger = logging.getLogger('whatsapp_bot')

def get_whatsapp_config():
    """Retrieve WhatsApp Cloud API configuration from environment / settings."""
    phone_number_id = getattr(settings, 'WHATSAPP_PHONE_NUMBER_ID', None)
    access_token = getattr(settings, 'WHATSAPP_ACCESS_TOKEN', None)
    verify_token = getattr(settings, 'WHATSAPP_VERIFY_TOKEN', 'foyed_property_secure_webhook_token_2026')
    business_phone = getattr(settings, 'WHATSAPP_BUSINESS_PHONE_NUMBER', '+8801700000000')
    api_version = getattr(settings, 'WHATSAPP_API_VERSION', 'v21.0')
    
    is_live = bool(phone_number_id and access_token and 
                   phone_number_id != 'your-whatsapp-phone-number-id' and 
                   access_token != 'your-whatsapp-cloud-api-system-user-token')
    
    return {
        'phone_number_id': phone_number_id,
        'access_token': access_token,
        'verify_token': verify_token,
        'business_phone': business_phone,
        'api_version': api_version,
        'is_live': is_live
    }


def send_whatsapp_raw(payload):
    """
    Dispatch a JSON payload to Meta WhatsApp Cloud API endpoint:
    POST https://graph.facebook.com/{v21.0}/{PHONE_NUMBER_ID}/messages
    """
    config = get_whatsapp_config()
    
    if not config['is_live']:
        logger.info(f"[WhatsApp Cloud API SIMULATED] Config is in development/offline mode. Payload: {json.dumps(payload)[:180]}...")
        return {
            'success': True,
            'simulated': True,
            'messages': [{'id': f"sim_{payload.get('to', 'unknown')}_{uuid.uuid4().hex[:12]}"}]
        }

    url = f"https://graph.facebook.com/{config['api_version']}/{config['phone_number_id']}/messages"
    headers = {
        'Authorization': f"Bearer {config['access_token']}",
        'Content-Type': 'application/json'
    }

    req = urllib.request.Request(url, data=json.dumps(payload).encode('utf-8'), headers=headers, method='POST')
    
    try:
        with urllib.request.urlopen(req, timeout=12) as response:
            res_data = json.loads(response.read().decode('utf-8'))
            logger.info(f"[WhatsApp Cloud API] Message dispatched successfully: {res_data}")
            return {
                'success': True,
                'simulated': False,
                'data': res_data,
                'messages': res_data.get('messages', [])
            }
    except urllib.error.HTTPError as e:
        err_body = e.read().decode('utf-8')
        logger.error(f"[WhatsApp Cloud API ERROR] HTTP {e.code}: {err_body}")
        return {
            'success': False,
            'error': f"HTTP {e.code}: {err_body}",
            'simulated': False
        }
    except Exception as e:
        logger.error(f"[WhatsApp Cloud API EXCEPTION] {str(e)}")
        return {
            'success': False,
            'error': str(e),
            'simulated': False
        }


def send_text_message(to_phone, message_text):
    """Send standard text message to user."""
    # Clean phone number (digits only, e.g. 88017...)
    clean_to = "".join([c for c in str(to_phone) if c.isdigit()])
    payload = {
        "messaging_product": "whatsapp",
        "recipient_type": "individual",
        "to": clean_to,
        "type": "text",
        "text": {
            "preview_url": True,
            "body": message_text
        }
    }
    return send_whatsapp_raw(payload)


def send_interactive_buttons(to_phone, body_text, buttons, header_text=None, footer_text="FoyedProperty International • Prime Marketplace"):
    """
    Send interactive quick reply buttons (max 3 buttons).
    buttons: [{'id': 'btn_id', 'title': 'Button Title'}]
    """
    clean_to = "".join([c for c in str(to_phone) if c.isdigit()])
    
    action_buttons = []
    for btn in buttons[:3]:
        action_buttons.append({
            "type": "reply",
            "reply": {
                "id": str(btn.get("id")),
                "title": str(btn.get("title"))[:20]  # Meta limit: max 20 chars
            }
        })

    interactive = {
        "type": "button",
        "body": {
            "text": body_text
        },
        "action": {
            "buttons": action_buttons
        }
    }

    if header_text:
        interactive["header"] = {
            "type": "text",
            "text": str(header_text)[:60]
        }
    if footer_text:
        interactive["footer"] = {
            "text": str(footer_text)[:60]
        }

    payload = {
        "messaging_product": "whatsapp",
        "recipient_type": "individual",
        "to": clean_to,
        "type": "interactive",
        "interactive": interactive
    }
    return send_whatsapp_raw(payload)


def mark_message_as_read(message_id):
    """Mark an incoming customer message as read."""
    if not message_id or message_id.startswith("sim_"):
        return {'success': True, 'simulated': True}

    payload = {
        "messaging_product": "whatsapp",
        "status": "read",
        "message_id": message_id
    }
    return send_whatsapp_raw(payload)
