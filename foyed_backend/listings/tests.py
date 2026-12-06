import json
from decimal import Decimal
from django.test import TestCase, Client
from django.contrib.auth.models import User
from listings.models import Property, Category, PropertyImage, UserProfile

class PropertySubmissionTests(TestCase):
    def setUp(self):
        self.client = Client()
        # Seed categories
        self.cat_villa = Category.objects.create(name="Villa & Private Estate", slug="villa", order=1)
        self.cat_penthouse = Category.objects.create(name="Sky Penthouse", slug="penthouse", order=2)
        self.cat_apt = Category.objects.create(name="Luxury Apartment", slug="apartment", order=3)

    def test_for_sale_property_submission(self):
        """Test submitting a 'For Sale' (buy) listing from frontend wizard"""
        payload = {
            "submitterName": "Tariq Al-Mansoor",
            "submitterEmail": "tariq@emiratesluxury.com",
            "submitterPhone": "+971 50 999 8888",
            "submitterRole": "Licensed Broker",
            "licenseNumber": "RERA-BROKER-88219",
            "property": {
                "id": "fp-sub-sale-test",
                "title": "Emirates Hills Lakeside Mansion",
                "category": "buy",  # For Sale
                "propertyType": "villa",
                "price": 14500000,
                "currency": "USD",
                "location": {
                    "address": "Sector E, Villa 22, Emirates Hills",
                    "city": "Dubai",
                    "country": "United Arab Emirates",
                    "neighborhood": "Emirates Hills",
                    "coordinates": {"lat": 25.0722, "lng": 55.1788}
                },
                "specs": {
                    "bedrooms": 7,
                    "bathrooms": 9,
                    "areaSqFt": 16500,
                    "parkingSpaces": 6,
                    "yearBuilt": 2024,
                    "furnishing": "Fully Furnished",
                    "hoaMonthly": 2500,
                    "propertyTaxAnnual": 18000
                },
                "features": ["Private Lake View", "Rooftop Helipad", "10-Car Showroom Garage"],
                "images": [
                    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200",
                    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200"
                ],
                "videoUrl": "https://www.youtube.com/embed/sample",
                "description": "Prestigious lakeside estate in Emirates Hills with panoramic golf course views.",
                "agent": {
                    "name": "Tariq Al-Mansoor",
                    "phone": "+971 50 999 8888",
                    "email": "tariq@emiratesluxury.com"
                }
            }
        }

        res = self.client.post(
            '/api/properties/submit/',
            data=json.dumps(payload),
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 201)
        data = res.json()
        self.assertTrue(data['success'])
        self.assertEqual(data['status'], 'pending')
        self.assertEqual(data['category'], 'buy')
        self.assertEqual(data['category_display'], 'For Sale')

        # Verify database record
        prop = Property.objects.get(id=data['id'])
        self.assertEqual(prop.title, "Emirates Hills Lakeside Mansion")
        self.assertEqual(prop.category, "buy")
        self.assertEqual(prop.status, "pending")
        self.assertEqual(prop.price, Decimal("14500000.00"))
        self.assertEqual(prop.bedrooms, 7)
        self.assertEqual(prop.bathrooms, 9)
        self.assertEqual(prop.area_sqft, 16500)
        self.assertEqual(prop.owner_name, "Tariq Al-Mansoor")
        self.assertEqual(prop.owner_email, "tariq@emiratesluxury.com")
        self.assertEqual(prop.owner_phone, "+971 50 999 8888")
        self.assertEqual(prop.property_category, self.cat_villa)
        self.assertEqual(prop.property_images.count(), 2)

    def test_for_rent_property_submission(self):
        """Test submitting a 'For Rent' listing from frontend wizard"""
        payload = {
            "submitterName": "Elena Rostova",
            "submitterEmail": "elena.r@luxuryrentals.com",
            "submitterPhone": "+44 20 7946 0888",
            "submitterRole": "Property Owner",
            "licenseNumber": "OWNER-DEED-KENSINGTON-12",
            "property": {
                "id": "fp-sub-rent-test",
                "title": "Kensington High Street Luxury Flat for Rent",
                "category": "rent",  # For Rent
                "propertyType": "apartment",
                "price": 12500,
                "pricePeriod": "month",
                "currency": "USD",
                "location": {
                    "address": "142 Kensington High Street, Flat 4B",
                    "city": "London",
                    "country": "United Kingdom",
                    "neighborhood": "Kensington",
                    "coordinates": {"lat": 51.501, "lng": -0.192}
                },
                "specs": {
                    "bedrooms": 3,
                    "bathrooms": 3,
                    "areaSqFt": 2200,
                    "parkingSpaces": 1,
                    "yearBuilt": 2021,
                    "furnishing": "Designer Furnished",
                    "hoaMonthly": 600,
                    "propertyTaxAnnual": 4500
                },
                "features": ["24/7 Concierge", "Underground Parking", "Balcony View"],
                "images": [
                    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200"
                ],
                "videoUrl": "",
                "description": "Designer 3-bed flat in prime Kensington available for 12+ month tenancies.",
                "agent": {
                    "name": "Elena Rostova",
                    "phone": "+44 20 7946 0888",
                    "email": "elena.r@luxuryrentals.com"
                }
            }
        }

        res = self.client.post(
            '/api/properties/submit/',
            data=json.dumps(payload),
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 201)
        data = res.json()
        self.assertTrue(data['success'])
        self.assertEqual(data['status'], 'pending')
        self.assertEqual(data['category'], 'rent')
        self.assertEqual(data['category_display'], 'For Rent')

        # Verify database record
        prop = Property.objects.get(id=data['id'])
        self.assertEqual(prop.title, "Kensington High Street Luxury Flat for Rent")
        self.assertEqual(prop.category, "rent")
        self.assertEqual(prop.status, "pending")
        self.assertEqual(prop.price, Decimal("12500.00"))
        self.assertEqual(prop.bedrooms, 3)
        self.assertEqual(prop.owner_name, "Elena Rostova")
        self.assertEqual(prop.property_category, self.cat_apt)
        self.assertEqual(prop.property_images.count(), 1)

    def test_missing_required_fields_validation(self):
        """Missing title or price returns 400"""
        res_no_title = self.client.post(
            '/api/properties/submit/',
            data=json.dumps({"price": 500000}),
            content_type='application/json'
        )
        self.assertEqual(res_no_title.status_code, 400)

        res_no_price = self.client.post(
            '/api/properties/submit/',
            data=json.dumps({"title": "Test Listing"}),
            content_type='application/json'
        )
        self.assertEqual(res_no_price.status_code, 400)

    def test_get_method_not_allowed(self):
        """GET request to /api/properties/submit/ returns 405"""
        res = self.client.get('/api/properties/submit/')
        self.assertEqual(res.status_code, 405)

    def test_moderation_unauthorized_user_blocked(self):
        """Unauthenticated user cannot approve listings via API"""
        prop = Property.objects.create(
            title="Unapproved Property",
            price=Decimal("1000000"),
            status="pending"
        )
        res = self.client.post(f'/api/properties/{prop.id}/moderate/')
        self.assertEqual(res.status_code, 403)

    def test_executive_admin_dashboard_rendering(self):
        """Verify the custom luxury executive dashboard renders with KPI metrics, tabs, and direct property click actions"""
        admin_user = User.objects.create_superuser(
            username='exec_admin',
            email='admin@foyedproperty.com',
            password='Password123!'
        )
        Property.objects.create(
            title="Luxury Test Villa",
            price=2500000.00,
            status="pending",
            category="buy",
            address="Road 1, Gulshan",
            city="Dhaka"
        )
        self.client.force_login(admin_user)
        res = self.client.get('/admin/')
        self.assertEqual(res.status_code, 200)
        content = res.content.decode('utf-8')
        self.assertIn('FoyedProperty Executive Control Center', content)
        self.assertIn('Portfolio Valuation', content)
        self.assertIn('Moderation Queue', content)
        self.assertIn('Real Estate Inventory by Category', content)
        # Direct clickable links and tabs verification
        self.assertIn('tab-moderation-queue', content)
        self.assertIn('tab-all-portfolio', content)
        self.assertIn('fp-kpi-card', content)
        self.assertIn('fp-clickable-row', content)
        self.assertIn('/admin/listings/property/?category__exact=buy', content)

    def test_submit_property_page_renders(self):
        """Verify the Seamless Property Submission Wizard page renders 200 OK"""
        res1 = self.client.get('/submit-property/')
        self.assertEqual(res1.status_code, 200)
        self.assertIn('Seamless Property Submission', res1.content.decode('utf-8'))

        res2 = self.client.get('/submit-property.html')
        self.assertEqual(res2.status_code, 200)
        self.assertIn('Seamless Property Submission', res2.content.decode('utf-8'))

    def test_property_submission_with_base64_photo(self):
        """Verify submission with base64 encoded photo handles decoding, disk saving, and database creation"""
        # Minimal 1x1 transparent PNG as base64
        tiny_b64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        payload = {
            "submitterName": "Zuhair Al-Hassan",
            "submitterEmail": "zuhair@dubaiholdings.ae",
            "submitterPhone": "+971 50 123 4567",
            "submitterRole": "Property Owner",
            "property": {
                "title": "Palm Jumeirah Signature Villa",
                "category": "buy",
                "propertyType": "villa",
                "price": 8900000,
                "location": {
                    "address": "Frond N, Villa 15, Palm Jumeirah",
                    "city": "Dubai",
                    "country": "UAE"
                },
                "specs": {
                    "bedrooms": 5,
                    "bathrooms": 6,
                    "areaSqFt": 7200
                },
                "images": [tiny_b64],
                "description": "Exclusive beachfront luxury villa with private beach access."
            }
        }
        res = self.client.post(
            '/api/properties/submit/',
            data=json.dumps(payload),
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 201)
        data = res.json()
        self.assertTrue(data.get('success'))
        prop_id = data.get('id')
        prop = Property.objects.get(id=prop_id)
        self.assertEqual(prop.status, 'pending')
        self.assertEqual(prop.owner_name, 'Zuhair Al-Hassan')
        # Check that the base64 was saved to a media file URL
        self.assertTrue(prop.image_url.startswith('/media/properties/'))
        self.assertEqual(prop.property_images.count(), 1)


class UserManagementAdminTests(TestCase):
    def setUp(self):
        self.client = Client()
        # Create Super Admin user
        self.admin_user = User.objects.create_superuser(
            username='admin_boss',
            email='boss@foyedproperty.com',
            password='AdminPassword123!'
        )
        self.admin_profile, _ = UserProfile.objects.get_or_create(user=self.admin_user, defaults={'role': 'admin'})

        # Create regular normal user (buyer)
        self.normal_user = User.objects.create_user(
            username='regular_buyer',
            email='buyer@foyedproperty.com',
            password='BuyerPassword123!'
        )
        self.normal_profile, _ = UserProfile.objects.get_or_create(user=self.normal_user, defaults={'role': 'buyer'})

    def test_make_admin_action(self):
        """Admin can promote a normal user to Super Admin"""
        self.client.force_login(self.admin_user)
        res = self.client.get(f'/admin/auth/user/{self.normal_user.id}/make-admin/', follow=True)
        self.assertEqual(res.status_code, 200)

        self.normal_user.refresh_from_db()
        self.assertTrue(self.normal_user.is_staff)
        self.assertTrue(self.normal_user.is_superuser)
        self.assertTrue(self.normal_user.is_active)
        self.assertEqual(self.normal_user.profile.role, 'admin')

    def test_make_normal_action(self):
        """Admin can demote an admin user to Normal User (Buyer)"""
        # First promote the user
        self.normal_user.is_staff = True
        self.normal_user.is_superuser = True
        self.normal_user.save()
        self.normal_user.profile.role = 'admin'
        self.normal_user.profile.save()

        self.client.force_login(self.admin_user)
        res = self.client.get(f'/admin/auth/user/{self.normal_user.id}/make-normal/', follow=True)
        self.assertEqual(res.status_code, 200)

        self.normal_user.refresh_from_db()
        self.assertFalse(self.normal_user.is_staff)
        self.assertFalse(self.normal_user.is_superuser)
        self.assertEqual(self.normal_user.profile.role, 'buyer')

    def test_cannot_demote_self(self):
        """Admin cannot demote their own account"""
        self.client.force_login(self.admin_user)
        res = self.client.get(f'/admin/auth/user/{self.admin_user.id}/make-normal/', follow=True)
        self.assertEqual(res.status_code, 200)

        self.admin_user.refresh_from_db()
        self.assertTrue(self.admin_user.is_superuser)

    def test_block_and_unblock_user(self):
        """Admin can block and subsequently unblock a user"""
        self.client.force_login(self.admin_user)

        # 1. Block user
        res = self.client.get(f'/admin/auth/user/{self.normal_user.id}/toggle-block/', follow=True)
        self.assertEqual(res.status_code, 200)
        self.normal_user.refresh_from_db()
        self.assertFalse(self.normal_user.is_active)

        # 2. Blocked user cannot log in
        login_res = self.client.post(
            '/api/auth/login/',
            data=json.dumps({'username': 'regular_buyer', 'password': 'BuyerPassword123!'}),
            content_type='application/json'
        )
        self.assertEqual(login_res.status_code, 403)
        self.assertIn('BLOCKED', login_res.json().get('error', ''))

        # 3. Unblock user
        res_unblock = self.client.get(f'/admin/auth/user/{self.normal_user.id}/toggle-block/', follow=True)
        self.assertEqual(res_unblock.status_code, 200)
        self.normal_user.refresh_from_db()
        self.assertTrue(self.normal_user.is_active)

        # 4. Now user can log in
        login_ok = self.client.post(
            '/api/auth/login/',
            data=json.dumps({'username': 'regular_buyer', 'password': 'BuyerPassword123!'}),
            content_type='application/json'
        )
        self.assertEqual(login_ok.status_code, 200)
        self.assertTrue(login_ok.json().get('success'))

    def test_user_profile_admin_actions(self):
        """Operations also work seamlessly from listings UserProfile admin"""
        self.client.force_login(self.admin_user)
        profile_id = self.normal_user.profile.id

        # Make Admin via UserProfile URL
        res = self.client.get(f'/admin/listings/userprofile/{profile_id}/make-admin/', follow=True)
        self.assertEqual(res.status_code, 200)
        self.normal_user.refresh_from_db()
        self.assertTrue(self.normal_user.is_superuser)

        # Make Normal via UserProfile URL
        res = self.client.get(f'/admin/listings/userprofile/{profile_id}/make-normal/', follow=True)
        self.assertEqual(res.status_code, 200)
        self.normal_user.refresh_from_db()
        self.assertFalse(self.normal_user.is_superuser)

        # Block via UserProfile URL
        res = self.client.get(f'/admin/listings/userprofile/{profile_id}/toggle-block/', follow=True)
        self.assertEqual(res.status_code, 200)
        self.normal_user.refresh_from_db()
        self.assertFalse(self.normal_user.is_active)

    def test_api_user_action_endpoints(self):
        """PATCH /api/users/<id>/ supports action commands"""
        # Block via API
        res = self.client.patch(
            f'/api/users/{self.normal_user.id}/',
            data=json.dumps({'action': 'block'}),
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 200)
        self.normal_user.refresh_from_db()
        self.assertFalse(self.normal_user.is_active)

        # Unblock via API
        res = self.client.patch(
            f'/api/users/{self.normal_user.id}/',
            data=json.dumps({'action': 'unblock'}),
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 200)
        self.normal_user.refresh_from_db()
        self.assertTrue(self.normal_user.is_active)

        # Make Admin via API
        res = self.client.patch(
            f'/api/users/{self.normal_user.id}/',
            data=json.dumps({'action': 'make_admin'}),
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 200)
        self.normal_user.refresh_from_db()
        self.assertTrue(self.normal_user.is_superuser)
        self.assertEqual(self.normal_user.profile.role, 'admin')

        # Make Normal via API
        res = self.client.patch(
            f'/api/users/{self.normal_user.id}/',
            data=json.dumps({'action': 'make_normal'}),
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 200)
        self.normal_user.refresh_from_db()
        self.assertFalse(self.normal_user.is_superuser)
        self.assertEqual(self.normal_user.profile.role, 'buyer')

