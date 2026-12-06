import json
from decimal import Decimal
from django.test import TestCase, Client
from django.contrib.auth.models import User
from .models import Professional
from listings.models import UserProfile

class ProfessionalSpecialistAPITests(TestCase):
    def setUp(self):
        self.client = Client()
        self.active_pro = Professional.objects.create(
            name="Advocate A. K. Rahman",
            profession="lawyer",
            title="Senior Property Advocate",
            firm_name="Rahman & Partners",
            location="Gulshan-2, Dhaka",
            experience_years=16,
            rating=Decimal("4.95"),
            review_count=42,
            cases_solved=180,
            license_number="DH-BAR-2008-041",
            is_verified=True,
            is_active=True,
            email="rahman@rahmanlaw.bd",
            phone="+8801711223344"
        )
        self.inactive_pro = Professional.objects.create(
            name="Deactivated Specialist",
            profession="surveyor",
            title="Boundary Surveyor",
            is_verified=False,
            is_active=False
        )

    def test_get_specialists_public_only_returns_active(self):
        # Public visitor should see active_pro, not inactive_pro
        response = self.client.get('/api/specialists/')
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['count'], 1)
        self.assertEqual(data['results'][0]['name'], "Advocate A. K. Rahman")
        self.assertEqual(data['results'][0]['isActive'], True)

    def test_specialists_aliased_route(self):
        # Both /api/specialists/ and /api/professionals/ must work identically
        res_spec = self.client.get('/api/specialists/')
        res_prof = self.client.get('/api/professionals/')
        self.assertEqual(res_spec.status_code, 200)
        self.assertEqual(res_prof.status_code, 200)
        self.assertEqual(res_spec.json()['count'], res_prof.json()['count'])

    def test_create_specialist_post(self):
        payload = {
            'fullName': 'Engr. Sarah Jenkins',
            'profession': 'engineer',
            'title': 'Senior Structural Auditor',
            'firm': 'Jenkins & Associates',
            'location': 'Banani, Dhaka',
            'experienceYears': 12,
            'licenseNumber': 'IEB-ENG-2012-99',
            'isVerified': True,
            'isActive': True,
            'email': 'sarah@jenkins.com',
            'phone': '+8801822334455'
        }
        response = self.client.post(
            '/api/specialists/',
            data=json.dumps(payload),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 201)
        data = response.json()
        self.assertTrue(data['success'])
        self.assertEqual(data['specialist']['fullName'], 'Engr. Sarah Jenkins')
        self.assertTrue(Professional.objects.filter(name='Engr. Sarah Jenkins').exists())

    def test_update_specialist_patch(self):
        payload = {
            'title': 'Principal Property Counsel',
            'experienceYears': 18
        }
        response = self.client.patch(
            f'/api/specialists/{self.active_pro.id}/',
            data=json.dumps(payload),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        self.active_pro.refresh_from_db()
        self.assertEqual(self.active_pro.title, 'Principal Property Counsel')
        self.assertEqual(self.active_pro.experience_years, 18)

    def test_deactivate_specialist_hides_from_frontend(self):
        # Toggling isActive to false removes specialist from public listing
        self.client.patch(
            f'/api/specialists/{self.active_pro.id}/',
            data=json.dumps({'isActive': False}),
            content_type='application/json'
        )
        response = self.client.get('/api/specialists/')
        self.assertEqual(response.json()['count'], 0)

    def test_delete_specialist(self):
        response = self.client.delete(f'/api/specialists/{self.active_pro.id}/')
        self.assertEqual(response.status_code, 200)
        self.assertFalse(Professional.objects.filter(pk=self.active_pro.id).exists())


class UserManagementAPITests(TestCase):
    def setUp(self):
        self.client = Client()
        self.user = User.objects.create_user(
            username='testclient',
            email='testclient@example.com',
            password='Password123!',
            first_name='Test',
            last_name='User'
        )
        UserProfile.objects.create(
            user=self.user,
            role='client',
            phone='+8801900112233'
        )

    def test_get_users_list(self):
        response = self.client.get('/api/users/')
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(data['count'] >= 1)
        user_entry = next((u for u in data['results'] if u['username'] == 'testclient'), None)
        self.assertIsNotNone(user_entry)
        self.assertEqual(user_entry['role'], 'client')

    def test_create_user_post(self):
        payload = {
            'username': 'newagent',
            'email': 'newagent@example.com',
            'password': 'AgentPassword123!',
            'first_name': 'Sarah',
            'last_name': 'Connor',
            'role': 'agent',
            'phone': '+8801700998877',
            'company_name': 'Prime Realty'
        }
        response = self.client.post(
            '/api/users/',
            data=json.dumps(payload),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 201)
        self.assertTrue(User.objects.filter(username='newagent').exists())
        user_obj = User.objects.get(username='newagent')
        self.assertEqual(user_obj.profile.role, 'agent')
        self.assertEqual(user_obj.profile.company_name, 'Prime Realty')

    def test_update_user_patch(self):
        payload = {
            'first_name': 'UpdatedName',
            'role': 'agent',
            'phone': '+8801888999000'
        }
        response = self.client.patch(
            f'/api/users/{self.user.id}/',
            data=json.dumps(payload),
            content_type='application/json'
        )
        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertEqual(self.user.first_name, 'UpdatedName')
        self.assertEqual(self.user.profile.role, 'agent')
        self.assertEqual(self.user.profile.phone, '+8801888999000')

    def test_delete_user(self):
        response = self.client.delete(f'/api/users/{self.user.id}/')
        self.assertEqual(response.status_code, 200)
        self.assertFalse(User.objects.filter(pk=self.user.id).exists())
