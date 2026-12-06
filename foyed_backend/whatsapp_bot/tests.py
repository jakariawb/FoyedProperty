import json
from django.test import TestCase, Client
from django.contrib.auth.models import User
from django.utils import timezone
from .models import WhatsAppCustomer, WhatsAppMessage
from .cloud_api import get_whatsapp_config
from consultancy.models import ConsultancyService, ConsultationRequest
from listings.models import Property, Category

class WhatsAppBotTests(TestCase):
    def setUp(self):
        self.client = Client()
        
        # Create test admin user
        self.admin_user = User.objects.create_superuser(
            username='test_admin',
            email='admin@foyedproperty.com',
            password='TestPassword123!'
        )

        # Create sample service
        self.service = ConsultancyService.objects.create(
            title="Land & Mouza Advisory",
            track="land",
            tagline="Cadastral vetting and title deed audit",
            description="Complete ownership verification.",
            pricing="From $250",
            turnaround_time="2-4 business days",
            is_active=True
        )

        # Create sample property category and listing
        self.category = Category.objects.create(
            name="Residential",
            slug="residential"
        )
        self.property = Property.objects.create(
            title="The Grand Palm Penthouse",
            slug="grand-palm-penthouse",
            category="buy",
            property_category=self.category,
            price=1250000,
            address="Road 11, Gulshan",
            city="Gulshan",
            country="Bangladesh",
            bedrooms=4,
            bathrooms=5,
            area_sqft=4200,
            status='active',
            is_featured=True
        )

    def test_webhook_verification_success(self):
        config = get_whatsapp_config()
        response = self.client.get('/api/whatsapp/webhook/', {
            'hub.mode': 'subscribe',
            'hub.verify_token': config['verify_token'],
            'hub.challenge': 'CHALLENGE_STRING_12345'
        })
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.content.decode(), 'CHALLENGE_STRING_12345')

    def test_webhook_verification_failure(self):
        response = self.client.get('/api/whatsapp/webhook/', {
            'hub.mode': 'subscribe',
            'hub.verify_token': 'WRONG_TOKEN',
            'hub.challenge': 'CHALLENGE_STRING_12345'
        })
        self.assertEqual(response.status_code, 403)

    def test_inbound_greeting_creates_customer_and_welcomes(self):
        payload = {
            "object": "whatsapp_business_account",
            "entry": [{
                "id": "12345",
                "changes": [{
                    "value": {
                        "messaging_product": "whatsapp",
                        "contacts": [{"profile": {"name": "Jonathan Drake"}, "wa_id": "8801700112233"}],
                        "messages": [{
                            "from": "8801700112233",
                            "id": "wamid.TEST001",
                            "timestamp": "1710000000",
                            "text": {"body": "Hello there!"},
                            "type": "text"
                        }]
                    },
                    "field": "messages"
                }]
            }]
        }

        res = self.client.post('/api/whatsapp/webhook/', data=json.dumps(payload), content_type='application/json')
        self.assertEqual(res.status_code, 200)

        # Verify customer was created
        customer = WhatsAppCustomer.objects.filter(phone_number="8801700112233").first()
        self.assertIsNotNone(customer)
        self.assertEqual(customer.profile_name, "Jonathan Drake")
        self.assertEqual(customer.status, 'bot_active')

        # Verify inbound & outbound messages were recorded
        inbound = customer.messages.filter(direction='inbound').first()
        self.assertIsNotNone(inbound)
        self.assertEqual(inbound.body, "Hello there!")

        outbound = customer.messages.filter(direction='outbound').first()
        self.assertIsNotNone(outbound)
        self.assertIn("FoyedProperty International", outbound.body)

    def test_services_query_intent(self):
        from .chatbot_engine import handle_incoming_message
        reply = handle_incoming_message("8801700112244", "What consultancy services do you have?", profile_name="Elena Vance")
        self.assertIn("Land & Mouza Advisory", reply)
        self.assertIn("$250", reply)

    def test_properties_query_intent(self):
        from .chatbot_engine import handle_incoming_message
        reply = handle_incoming_message("8801700112255", "Show me available apartments and properties", profile_name="Alex Mercer")
        self.assertIn("The Grand Palm Penthouse", reply)
        self.assertIn("1,250,000", reply)

    def test_full_booking_flow_creates_consultation_request_in_db(self):
        from .chatbot_engine import handle_incoming_message
        phone = "8801799887766"

        # Step 1: Trigger booking with service title
        r1 = handle_incoming_message(phone, "I want to book Land & Mouza Advisory", profile_name="Bruce Wayne")
        self.assertIn("Full Name", r1)

        # Step 2: Provide Name
        r2 = handle_incoming_message(phone, "Bruce Wayne")
        self.assertIn("Email Address", r2)

        # Step 3: Provide Email
        r3 = handle_incoming_message(phone, "bruce.wayne@gmail.com")
        self.assertIn("Location / Khatian / Deed", r3)

        # Step 4: Provide Location & Notes
        r4 = handle_incoming_message(phone, "Plot 42, Block B, Bashundhara R/A, CS Khatian 109")
        self.assertIn("Preferred Appointment Date", r4)

        # Step 5: Provide Date
        r5 = handle_incoming_message(phone, "2026-12-05")
        self.assertIn("Booking Confirmed", r5)
        self.assertIn("#CR-", r5)

        # Check existing database: ConsultationRequest must exist!
        req = ConsultationRequest.objects.filter(client_phone=phone).first()
        self.assertIsNotNone(req)
        self.assertEqual(req.client_name, "Bruce Wayne")
        self.assertEqual(req.client_email, "bruce.wayne@gmail.com")
        self.assertEqual(req.service, self.service)
        self.assertEqual(req.status, 'new')

    def test_status_tracking(self):
        from .chatbot_engine import handle_incoming_message
        phone = "8801788776655"
        
        # Create a consultation request in database
        req = ConsultationRequest.objects.create(
            service=self.service,
            service_name="Land & Mouza Advisory",
            client_name="Diana Prince",
            client_email="diana@gmail.com",
            client_phone=phone,
            status="scheduled",
            assigned_consultant="Adv. Tarek Rahman"
        )

        reply = handle_incoming_message(phone, "status", profile_name="Diana Prince")
        self.assertIn(f"#CR-{req.id}", reply)
        self.assertIn("Scheduled", reply)
        self.assertIn("Adv. Tarek Rahman", reply)

    def test_handover_to_human_agent(self):
        from .chatbot_engine import handle_incoming_message
        phone = "8801777665544"
        reply = handle_incoming_message(phone, "I need to talk to a human agent please", profile_name="Arthur Curry")
        self.assertIn("Human Support Handover Initiated", reply)

        customer = WhatsAppCustomer.objects.filter(phone_number=phone).first()
        self.assertEqual(customer.status, 'needs_human')

    def test_admin_reply_api(self):
        customer = WhatsAppCustomer.objects.create(
            phone_number="8801766554433",
            profile_name="Barry Allen",
            status="needs_human"
        )

        self.client.force_login(self.admin_user)
        res = self.client.post('/api/whatsapp/admin/reply/', data=json.dumps({
            'customer_id': customer.id,
            'message': 'Hello Barry, I am reviewing your deed records now.'
        }), content_type='application/json')

        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data['success'])

        customer.refresh_from_db()
        self.assertEqual(customer.status, 'human_agent')

        outbound = customer.messages.filter(direction='outbound', sender_type='human_agent').first()
        self.assertIsNotNone(outbound)
        self.assertEqual(outbound.body, 'Hello Barry, I am reviewing your deed records now.')

    def test_public_config_endpoint(self):
        res = self.client.get('/api/whatsapp/config/')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("wa_direct_url", data)
        self.assertIn("wa.me", data['wa_direct_url'])
