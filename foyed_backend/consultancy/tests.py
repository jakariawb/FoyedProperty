from django.test import TestCase, Client
from .models import ConsultancyService, ConsultationRequest

class ConsultancyLandingPageTests(TestCase):
    def setUp(self):
        self.client = Client()
        self.service = ConsultancyService.objects.create(
            title="Land & Plot Boundary Audit",
            slug="land-plot-boundary-audit",
            track="land",
            description="Cadastral boundary and title investigation.",
            turnaround_time="3-5 Business Days",
            pricing="From $300 / plot",
            is_active=True
        )

    def test_consultancy_landing_page_renders(self):
        """Verify dedicated consultancy landing page renders 200 OK and contains all 15 required sections"""
        response = self.client.get('/consultancy/')
        self.assertEqual(response.status_code, 200)
        content = response.content.decode('utf-8')
        self.assertIn('FoyedProperty Advisory', content)

        # 15 Specific Sections Verification
        expected_sections = [
            'id="hero"',                   # 1. Hero Section
            'id="about"',                  # 2. About Our Consultancy
            'id="services-overview"',      # 3. Our Consultancy Services
            'id="land-buying"',            # 4. Land Buying Consultancy
            'id="land-selling"',           # 5. Land Selling Consultancy
            'id="flat-consultancy"',       # 6. Flat Buying & Selling
            'id="house-consultancy"',      # 7. House Buying & Selling
            'id="document-verification"',  # 8. Property Document Verification
            'id="investment-consultancy"', # 9. Property Investment Consultancy
            'id="how-it-works"',           # 10. How Our Consultancy Works
            'id="why-choose-us"',          # 11. Why Choose FoyedProperty
            'id="team"',                   # 12. Our Professional Team
            'id="faq"',                    # 13. Frequently Asked Questions
            'id="request-form"',           # 14. Request a Consultation Form
            'id="contact-info"',           # 15. Contact Information
        ]
        for sec in expected_sections:
            self.assertIn(sec, content, f"Section landmark '{sec}' must be present in landing page")


    def test_consultancy_services_api(self):
        """Verify services list endpoint returns active tracks"""
        response = self.client.get('/api/consultancy/services/')
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn('results', data)
        self.assertGreaterEqual(len(data['results']), 1)

    def test_consultation_request_submission(self):
        """Verify consultation booking submission endpoint works seamlessly"""
        payload = {
            "name": "Zuhair Ahmed",
            "email": "zuhair@investor.com",
            "phone": "+8801700000000",
            "category": "land",
            "service_id": self.service.id,
            "property_location": "Purbachal Sector 14, Plot 22",
            "consultation_mode": "office",
            "preferred_date": "2026-11-20",
            "preferred_time": "14:00",
            "notes": "Need urgent RS/CS mutation verification."
        }
        response = self.client.post(
            '/api/consultancy/requests/',
            data=payload,
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 201)
        self.assertTrue(ConsultationRequest.objects.filter(client_email="zuhair@investor.com").exists())
