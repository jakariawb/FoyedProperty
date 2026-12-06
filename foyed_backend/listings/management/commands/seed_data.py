"""
Seed command to populate FoyedProperty SQLite database with realistic initial data:
- Luxury listings (Buy, Rent, Lease, Plots, Penthouses)
- Consultancy Service tracks & sample appointment requests
- Professional Specialists (Lawyers, Architects, Engineers, Consultants)
- Knowledge Center Educational Articles
"""

from decimal import Decimal
from django.core.management.base import BaseCommand
from listings.models import Property
from consultancy.models import ConsultancyService, ConsultationRequest
from professionals.models import Professional, ProfessionalApplication
from knowledge.models import Article

class Command(BaseCommand):
    help = 'Seeds initial realistic verified datasets for all 4 FoyedProperty pillars'

    def handle(self, *args, **kwargs):
        self.stdout.write(self.style.NOTICE("Starting FoyedProperty database seeding..."))

        # 1. Seed Properties
        properties_data = [
            {
                'title': 'The Sky Penthouse at Marina Heights',
                'category': 'buy',
                'property_type': 'penthouse',
                'price': Decimal('3850000'),
                'currency': 'USD',
                'address': '88 Marina Promenade, Tower A, Penthouse 52',
                'city': 'Dubai',
                'country': 'UAE',
                'latitude': Decimal('25.078200'),
                'longitude': Decimal('55.138800'),
                'bedrooms': 4,
                'bathrooms': 5,
                'area_sqft': 4850,
                'description': 'Perched on the 52nd floor, this architectural sky estate delivers unobstructed 360-degree views of the Arabian Gulf and Dubai Marina skyline. Italian marble kitchen, private infinity pool on terrace, and bespoke automated concierge systems.',
                'amenities': ['Infinity Pool', '360 Skyline View', 'Private High-Speed Elevator', 'Smart Home', '24/7 Concierge', 'Wine Cellar'],
                'image_url': 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80',
                'video_url': 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'virtual_tour_url': 'https://my.matterport.com/show/?m=sample',
                'is_featured': True,
                'is_verified': True,
                'deed_reference': 'DXB-LND-2026-9921',
                'status': 'active',
                'owner_name': 'Vance International Properties',
                'owner_email': 'alexander.vance@foyedproperty.com',
                'owner_phone': '+971 4 829 4000',
            },
            {
                'title': 'Bel-Air Contemporary Architectural Villa',
                'category': 'buy',
                'property_type': 'villa',
                'price': Decimal('8450000'),
                'currency': 'USD',
                'address': '1040 Stradella Road, Bel-Air',
                'city': 'Los Angeles',
                'country': 'USA',
                'latitude': Decimal('34.083700'),
                'longitude': Decimal('-118.448700'),
                'bedrooms': 6,
                'bathrooms': 8,
                'area_sqft': 8200,
                'description': 'A modernist trophy estate in prime lower Bel-Air. Soaring 14-foot ceilings, automated Fleetwood glass pocket doors that vanish into walls, 12-seat Dolby Atmos cinema, temperature-controlled 800-bottle wine room, and zero-edge infinity pool.',
                'amenities': ['Infinity Edge Pool', 'Dolby Atmos Theater', 'Wine Cellar', 'Motor Court', 'Zen Garden', 'Smart Security'],
                'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80',
                'is_featured': True,
                'is_verified': True,
                'deed_reference': 'LA-CO-DEED-7714',
                'status': 'active',
                'owner_name': 'Elena Rostova',
                'owner_email': 'elena.rostova@foyedproperty.com',
                'owner_phone': '+1 310 555 0192',
            },
            {
                'title': 'Gulshan 2 Diplomatic Zone Luxury Residence',
                'category': 'buy',
                'property_type': 'apartment',
                'price': Decimal('1850000'),
                'currency': 'USD',
                'address': 'Road 79, Gulshan 2 Diplomatic Enclave',
                'city': 'Dhaka',
                'country': 'Bangladesh',
                'latitude': Decimal('23.792500'),
                'longitude': Decimal('90.416700'),
                'bedrooms': 5,
                'bathrooms': 6,
                'area_sqft': 5400,
                'description': 'Exclusive single-unit residential apartment in the most secure enclave of Gulshan 2. 100% power backup, double-glazed soundproof acoustic glazing, imported German Poggenpohl kitchen, private servant quarters, and certified RAJUK approved drawings.',
                'amenities': ['Full Generator Backup', 'Acoustic Glazing', '3 Reserved Parkings', 'Rooftop Gym & Garden', 'CCTV Security'],
                'image_url': 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80',
                'is_featured': True,
                'is_verified': True,
                'deed_reference': 'DHK-GLS-CS-4820',
                'status': 'active',
                'owner_name': 'Kazi Real Estate Holdings',
                'owner_email': 'holdings@foyedproperty.com',
                'owner_phone': '+880 1711 000111',
            },
            {
                'title': 'Purbachal Sector 4 Lakeview Residential Plot',
                'category': 'buy',
                'property_type': 'plot',
                'price': Decimal('420000'),
                'currency': 'USD',
                'address': 'Plot 18, Road 204, Sector 4, Purbachal New Town',
                'city': 'Dhaka',
                'country': 'Bangladesh',
                'latitude': Decimal('23.834000'),
                'longitude': Decimal('90.521000'),
                'bedrooms': 0,
                'bathrooms': 0,
                'area_sqft': 7200,
                'description': '10 Katha prime residential corner plot overlooking the scenic natural lake of Sector 4. Direct 60-foot avenue access, mutation completed, zero encumbrances, registered deed in hand ready for instant biometric registration.',
                'amenities': ['Corner Plot', '60ft Wide Road Access', 'South-East Facing', 'Immediate Mutation Ready', 'Utility Lines Connected'],
                'image_url': 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=80',
                'is_featured': False,
                'is_verified': True,
                'deed_reference': 'RAJUK-PBC-SEC4-10K',
                'status': 'active',
                'owner_name': 'Dr. Tariq Ahmed',
                'owner_email': 'tariq.ahmed@foyedproperty.com',
                'owner_phone': '+880 1819 223344',
            },
            {
                'title': 'Banani 11 Grade-A Commercial Corporate Floor',
                'category': 'lease',
                'property_type': 'commercial',
                'price': Decimal('12500'),
                'currency': 'USD',
                'address': 'Level 9, Kemal Ataturk Avenue, Banani',
                'city': 'Dhaka',
                'country': 'Bangladesh',
                'latitude': Decimal('23.793700'),
                'longitude': Decimal('90.404300'),
                'bedrooms': 0,
                'bathrooms': 4,
                'area_sqft': 4200,
                'description': 'Fully fitted Grade-A corporate office floor with dedicated boardroom, 6 executive cabins, 48 open-plan ergonomic workstations, server room with precision cooling, high-speed fiber ring, and 4 basement parking allocations.',
                'amenities': ['Fitted Workstations', 'Executive Boardroom', 'Server Room Precision AC', '4 High-Speed Elevators', '4 Basement Parkings'],
                'image_url': 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80',
                'is_featured': True,
                'is_verified': True,
                'deed_reference': 'COMM-BNN-L9-4200',
                'status': 'active',
                'owner_name': 'Banani Heights Commercial Ltd.',
                'owner_email': 'leasing@bananiheights.com',
                'owner_phone': '+880 1912 345678',
            },
        ]

        for p_data in properties_data:
            prop, created = Property.objects.get_or_create(
                title=p_data['title'],
                defaults=p_data
            )
            if created:
                self.stdout.write(f"  + Created property: {prop.title}")

        # 2. Seed Consultancy Services
        services_data = [
            {
                'title': 'Cadastral Boundary & Mouza Map Verification',
                'track': 'land',
                'tagline': 'Certified GPS boundary survey, mouza sheet alignment and land record vetting',
                'description': 'We cross-reference the physical possession of land with historical Cadastral Survey (CS), Revisional Survey (RS), State Acquisition (SA), and Bangladesh Survey (BS) maps. Detects potential overlaps, road encroachment, or government khas/vested land encumbrances.',
                'pricing': 'From $350 / parcel',
                'turnaround_time': '3-4 business days',
                'deliverables': [
                    'Physical GPS Boundary Geo-Tagging Report',
                    'CS / RS / BS Mouza Sheet Overlay Map',
                    'AC Land Mutation & Khatian Authenticity Verification',
                    'Government Khas / Vested Land Clearance Audit',
                ],
                'icon': 'ti ti-map-pin',
                'badge': 'HIGH DEMAND',
                'order': 1,
            },
            {
                'title': 'Town Planning, RAJUK & CDA Layout Feasibility',
                'track': 'plot',
                'tagline': 'Building code compliance, FAR calculation, setback audit and zoning analysis',
                'description': 'Ensure your plot is 100% buildable before committing capital. Our chartered town planners evaluate Master Plan zoning, mandatory front/rear setback rules, maximum permissible Floor Area Ratio (FAR), and fire truck turning radius compliance.',
                'pricing': 'From $450 / plot',
                'turnaround_time': '4 business days',
                'deliverables': [
                    'Max Permissible Build Area & FAR Analysis',
                    'Mandatory Setbacks & Height Clearance Report',
                    'Soil Stratigraphy & Ground Water Test Review',
                    'Utility Grid Feasibility (Gas, Power, Water, Fiber)',
                ],
                'icon': 'ti ti-compass',
                'badge': 'ESSENTIAL',
                'order': 2,
            },
            {
                'title': 'High-Rise Apartment Handover & Snagging Inspection',
                'track': 'flat',
                'tagline': 'Comprehensive 150-point engineering snag list and undivided land deed review',
                'description': 'Never sign developer handover papers blindly. Our structural engineers inspect plaster integrity, dampness, laser-measured square footage, acoustic ratings, electrical load balance, and undivided share of land (USL) registry allocations.',
                'pricing': 'From $280 / apartment',
                'turnaround_time': '2 business days',
                'deliverables': [
                    '150-Point Architectural & Electrical Snagging Report',
                    'Laser Measured Usable vs Gross Square Footage Audit',
                    'Undivided Share of Land (USL) Deed Apportionment Review',
                    'Substation, Lift & Fire Safety System Certification',
                ],
                'icon': 'ti ti-home-check',
                'badge': 'POPULAR',
                'order': 3,
            },
            {
                'title': 'Architectural & Structural Health Feasibility',
                'track': 'house',
                'tagline': 'Non-destructive structural scan, dampness diagnosis, and retrofitting roadmap',
                'description': 'Designed for private house purchases and ancestral estates. Non-destructive core scanning evaluates rebar corrosion, column load capacities, seismic resilience, foundation settlement, and waterproofing conditions.',
                'pricing': 'From $600 / villa',
                'turnaround_time': '5 business days',
                'deliverables': [
                    'Non-Destructive Rebar Ultrasonic & Core Scan',
                    'Foundation Settlement & Load Capacity Evaluation',
                    'Thermal Imaging Dampness & Moisture Detection',
                    'Costed 10-Year Preventative Maintenance Schedule',
                ],
                'icon': 'ti ti-building-warehouse',
                'badge': 'PREMIUM',
                'order': 4,
            },
            {
                'title': 'Bank & Court Certified Property Valuation Report',
                'track': 'valuation',
                'tagline': 'Legally certified appraisal recognized by major domestic and international banks',
                'description': 'Certified market valuations required for mortgage underwriting, probate settlement, tax filings, partner buyout, or cross-border wealth declaration. Prepared in accordance with International Valuation Standards (IVS).',
                'pricing': 'From $500 / property',
                'turnaround_time': '3 business days',
                'deliverables': [
                    'Certified Fair Market & Distressed Sale Valuations',
                    'Comparable Market Analysis (CMA) with 5 Recent Comps',
                    'Capitalization Rate & Rental Yield Forecasting',
                    'Official Chartered Surveyor Stamp & Legal Signature',
                ],
                'icon': 'ti ti-chart-arrows',
                'badge': 'OFFICIAL',
                'order': 5,
            },
            {
                'title': '30-Year Chain of Title Vetting & Legal Due Diligence',
                'track': 'legal',
                'tagline': 'Certified non-encumbrance certificate, registry search and heirship verification',
                'description': 'Conducted by Supreme Court advocates. We audit the complete chain of ownership across the past 30 years at the Sub-Registry Office, inspecting registered deeds, powers of attorney, inheritance successions, mortgage charges, and pending court litigations.',
                'pricing': 'From $750 / title',
                'turnaround_time': '4 business days',
                'deliverables': [
                    '30-Year Non-Encumbrance Search Certificate (NEC)',
                    'Heirship Certificate & Succession Law Verification',
                    'Sub-Registry Volume Book Record Inspection',
                    'Senior Advocate Legal Title Opinion Letter',
                ],
                'icon': 'ti ti-scale',
                'badge': 'CRITICAL',
                'order': 6,
            },
        ]

        for s_data in services_data:
            serv, created = ConsultancyService.objects.get_or_create(
                title=s_data['title'],
                defaults=s_data
            )
            if created:
                self.stdout.write(f"  + Created consultancy service: {serv.title}")

        # Seed sample consultation requests
        req_samples = [
            {
                'client_name': 'Zakir Hossain Chowdhury',
                'client_email': 'zakir.chowdhury@primeholdings.com',
                'client_phone': '+880 1713 998877',
                'property_location': 'Gulshan 2, Dhaka (12 Katha plot)',
                'meeting_mode': 'office',
                'deed_numbers': 'CS 1024, RS 489, BS 1102 (Mouza: Bhola)',
                'notes': 'Need comprehensive 30-year chain of title vetting before executing irrevocable sales deed agreement.',
                'status': 'scheduled',
                'assigned_consultant': 'Barrister Rafiqul Islam',
            },
            {
                'client_name': 'Mrs. Sarah Rahman',
                'client_email': 'sarah.rahman@gmail.com',
                'client_phone': '+880 1819 445566',
                'property_location': 'Banani Road 11, Apt 6B',
                'meeting_mode': 'virtual',
                'deed_numbers': 'Deed No. 5819/2023',
                'notes': 'Apartment handover scheduled for next week. Requesting snagging inspection and laser square footage audit.',
                'status': 'new',
            }
        ]
        for r_data in req_samples:
            req, created = ConsultationRequest.objects.get_or_create(
                client_name=r_data['client_name'],
                defaults=r_data
            )
            if created:
                self.stdout.write(f"  + Created consultation request: {req.client_name}")

        # 3. Seed Professionals
        professionals_data = [
            {
                'name': 'Barrister Rafiqul Islam',
                'profession': 'lawyer',
                'title': 'Senior Partner & Supreme Court Advocate',
                'firm_name': 'Islam & Partners Legal Chambers',
                'location': 'Supreme Court Bar, Dhaka',
                'experience_years': 18,
                'rating': Decimal('4.95'),
                'review_count': 64,
                'cases_solved': 340,
                'license_number': 'BC-ADV-2008-4102',
                'is_verified': True,
                'badge': 'VERIFIED PRO',
                'email': 'rafiqul.islam@islamlegal.com',
                'phone': '+880 2 956 4100',
                'avatar_url': 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
                'bio': 'Specializing in complex real estate litigation, title deed vetting, property succession disputes, and high-value corporate land acquisition due diligence.',
                'specialties': ['30-Year Title Vetting', 'Supreme Court Litigation', 'Heirship & Succession Law', 'Acquisition Due Diligence'],
                'fee_rate': 'Consultation from $100 / hr',
            },
            {
                'name': 'Ar. Tasneem Farhana',
                'profession': 'architect',
                'title': 'Fellow IAB & Principal Architect',
                'firm_name': 'Atelier Nexus Architecture',
                'location': 'Gulshan 1, Dhaka',
                'experience_years': 14,
                'rating': Decimal('4.92'),
                'review_count': 42,
                'cases_solved': 95,
                'license_number': 'IAB-F-2140',
                'is_verified': True,
                'badge': 'VERIFIED PRO',
                'email': 'tasneem@ateliernexus.com',
                'phone': '+880 1711 889900',
                'avatar_url': 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
                'bio': 'Award-winning sustainable luxury residential architect with extensive experience in RAJUK building code approvals, biophilic villa design, and spatial optimization.',
                'specialties': ['Luxury Villa Architecture', 'RAJUK Building Code Approvals', 'Biophilic Design', 'Sustainable High-Rise'],
                'fee_rate': 'Consultation from $85 / hr',
            },
            {
                'name': 'Engr. M. A. Karim',
                'profession': 'engineer',
                'title': 'FIEB & Chief Structural Engineer',
                'firm_name': 'Delta Structural Consultants Ltd.',
                'location': 'Motijheel C/A, Dhaka',
                'experience_years': 22,
                'rating': Decimal('4.90'),
                'review_count': 58,
                'cases_solved': 180,
                'license_number': 'IEB-PE-10492',
                'is_verified': True,
                'badge': 'VERIFIED PRO',
                'email': 'karim@deltastructural.com',
                'phone': '+880 1819 112233',
                'avatar_url': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
                'bio': 'Chartered professional engineer specializing in seismic vulnerability audits, non-destructive structural concrete scanning, foundation design, and construction quality monitoring.',
                'specialties': ['Structural Integrity Audits', 'Non-Destructive Testing', 'Seismic Retrofitting', 'Foundation Design'],
                'fee_rate': 'Consultation from $95 / hr',
            },
            {
                'name': 'Syed H. Chowdhury, CFA',
                'profession': 'consultant',
                'title': 'Head of Real Estate Capital Markets',
                'firm_name': 'Crownstone Advisory Partners',
                'location': 'Banani, Dhaka',
                'experience_years': 12,
                'rating': Decimal('4.88'),
                'review_count': 31,
                'cases_solved': 75,
                'license_number': 'CFA-BGD-8831',
                'is_verified': True,
                'badge': 'VERIFIED PRO',
                'email': 'shc@crownstone.com',
                'phone': '+880 1911 223344',
                'avatar_url': 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
                'bio': 'Advising family offices and international institutional investors on commercial real estate portfolio allocation, capitalization rates, and risk-adjusted yield modeling.',
                'specialties': ['Portfolio Asset Allocation', 'Capitalization Rate Modeling', 'REIT & Syndication Feasibility', 'Commercial M&A'],
                'fee_rate': 'Consultation from $120 / hr',
            },
            {
                'name': 'Advocate Farhana Siddiqui',
                'profession': 'lawyer',
                'title': 'Conveyancing Specialist & Dhaka Bar Member',
                'firm_name': 'Siddiqui & Co. Legal Advocates',
                'location': 'Kakrail, Dhaka',
                'experience_years': 11,
                'rating': Decimal('4.96'),
                'review_count': 89,
                'cases_solved': 210,
                'license_number': 'DBA-ADV-2015-8120',
                'is_verified': True,
                'badge': 'VERIFIED PRO',
                'email': 'farhana.siddiqui@siddiquilegal.com',
                'phone': '+880 1715 667788',
                'avatar_url': 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
                'bio': 'Expert conveyancing lawyer handling Sub-Registry biometric deed execution, gift and heba declarations, power of attorney drafting, and registry book search audits.',
                'specialties': ['Biometric Deed Execution', 'Sub-Registry Search', 'Heba & Gift Deed Drafting', 'Power of Attorney Verification'],
                'fee_rate': 'Consultation from $75 / hr',
            },
        ]

        for p_data in professionals_data:
            pro, created = Professional.objects.get_or_create(
                license_number=p_data['license_number'],
                defaults=p_data
            )
            if created:
                self.stdout.write(f"  + Created professional specialist: {pro.name}")

        # 4. Seed Knowledge Articles
        articles_data = [
            {
                'title': 'Understanding CS, RS, SA & BS Land Records in Bangladesh: The Complete Cadastral Guide',
                'category': 'land_documents',
                'author_name': 'FoyedProperty Legal Research Desk',
                'author_role': 'Senior Cadastral & Title Counsel',
                'read_time': '8 min read',
                'summary': 'A definitive breakdown of historical land survey records in Bangladesh—from the British Cadastral Survey (CS) to the ongoing Digital Bangladesh Survey (BDS)—and how each Khatian impacts your legal title.',
                'content': """
### The Evolutionary Journey of Land Records in Bangladesh

Understanding the provenance of land records in Bangladesh is the first line of defense against property fraud and disputed ownership. Because land tenure has undergone multiple historical transitions—from the British Colonial Permanent Settlement to post-independence digital surveys—a buyer must examine a sequence of surveys rather than relying on a single modern deed.

#### 1. Cadastral Survey (CS) - 1888 to 1940
The CS survey represents the foundational cadastral baseline in Bengal. Initiated under the Bengal Tenancy Act of 1885, CS records created the first scientifically surveyed plot boundaries (Naksha) and corresponding record-of-rights (Khatian). Every valid title chain must trace its roots back to the CS Khatian to establish legitimate ancestral possession.

#### 2. State Acquisition Survey (SA) - 1956 to 1963
Following the enactment of the East Bengal State Acquisition and Tenancy Act of 1950, feudal Zamindari rights were formally abolished. The SA survey was executed rapidly to assess land revenue directly payable to the government. While SA Khatians are critical, they occasionally contain clerical discrepancies because they were compiled under strict timelines without extensive ground resurveying.

#### 3. Revisional Survey (RS) - 1965 to 1990
The RS survey was commissioned to correct errors in the SA records and update plot ownership following physical ground re-measurement. In legal disputes, whenever a conflict arises between SA and RS records, courts generally accord higher evidentiary weight to the RS survey, provided it was accompanied by continuous uninterrupted possession.

#### 4. City / Bangladesh Survey (BS) - Modern Era
Conducted in major urban metropolises such as Dhaka and Chittagong, the City Survey updated records to reflect rapid urbanization, subdivision of plots, and high-rise developments.

#### Critical Checklist for Buyers:
- Always demand certified copies of CS, SA, RS, and BS Khatians.
- Confirm that the present seller's name is accurately reflected in the latest Dakhila (land development tax receipt).
- Ensure that an official AC Land Mutation (নামজারি) was performed upon every transfer in the ownership chain.
                """,
                'cover_image_url': 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=1400&q=80',
                'is_featured': True,
                'is_published': True,
            },
            {
                'title': 'How to Verify Land Deeds (দলিল) and Avoid Forged Registrations Before Buying',
                'category': 'buying_guides',
                'author_name': 'Advocate Farhana Siddiqui',
                'author_role': 'Senior Conveyancing Advocate',
                'read_time': '10 min read',
                'summary': 'Essential legal due diligence procedures to confirm deed authenticity, inspect Sub-Registry volume books, and detect counterfeit stamp papers before handing over earnest money.',
                'content': """
### Avoiding Property Scams: The Due Diligence Protocol

Deed forgery remains one of the greatest risks confronting real estate investors. Forgers frequently produce convincing photocopies of registered deeds on genuine non-judicial stamp papers. The only infallible shield is a rigorous physical inspection of official records at the concerned Sub-Registry Office.

#### Step 1: Physical Volume Book Verification (বালাম বই তল্লাশি)
Every registered deed is transcribed into official registry registers called Balam Boi (বালাম বই). Never rely solely on the physical deed handed to you by the seller. Appoint an authorized conveyancing advocate to apply for a formal search at the Sub-Registry Office to match:
- Deed number and registration year.
- Exact schedule of land (Mouza, JL Number, Khatian, Plot Number).
- Fingerprints, biometric logs, and signatures of both vendor and purchaser.

#### Step 2: Non-Encumbrance Certificate (NEC) Search
Request an official Search Slip (তল্লাশি ফরম) spanning at least 12 to 30 years. This reveals whether the property was pledged as mortgage collateral to any commercial bank, non-bank financial institution, or private creditor.

#### Step 3: Spot Possession & Neighbor Interview
Physical possession is nine-tenths of the law. Inspect the boundary pillars in broad daylight, verify utility meter registrations, and discreetly interview adjacent landowners to ensure no pending boundary disputes exist.
                """,
                'cover_image_url': 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1400&q=80',
                'is_featured': True,
                'is_published': True,
            },
            {
                'title': 'Property Inheritance Laws: Muslim, Hindu & Special Marriage Act Succession Explained',
                'category': 'property_law',
                'author_name': 'Barrister Rafiqul Islam',
                'author_role': 'Supreme Court Advocate',
                'read_time': '12 min read',
                'summary': 'A comprehensive legal exploration of religious and statutory inheritance rights governing real property in Bangladesh, with detailed inheritance share tables.',
                'content': """
### Succession and Inheritance Law: Navigating Property Devolution

When purchasing property inherited from a deceased individual, the buyer must ensure that every single legal heir has formally joined as an executant or has executed a registered power of attorney. The omission of even a distant sharer can render your purchase voidable in a partition suit.

#### 1. Muslim Law of Inheritance (Sharia / Muslim Family Laws Ordinance 1961)
Under Hanafi Sunni jurisprudence (which governs the majority of cases in Bangladesh), legal heirs are partitioned into three primary classes:
- **Sharers (Quranic Heirs):** Entitled to fixed statutory fractions (e.g., Wife receives 1/8th if there are surviving children, 1/4th if childless; Husband receives 1/4th with children, 1/2 without; Mother receives 1/6th).
- **Residuaries (Asaba):** Inherit the remaining estate after all Sharers receive their prescribed quotas. Sons and daughters inherit as residuaries where a male receives twice the share of a female.
- **Distant Kindred:** Inherit only when no Sharers or Residuaries exist.

#### 2. Section 4 of the Muslim Family Laws Ordinance (MFLO) 1961
Crucially, under Section 4, children of a predeceased son or daughter inherit the exact share their parent would have received if alive at the time of the deceased's death. Always verify whether predeceased siblings left surviving children.

#### 3. Certified Heirship Certificate (ওয়ারিশান সনদ)
Always insist on an official Warisan Sanad issued by the City Corporation Ward Councilor or Union Parishad Chairman, authenticated by a registered partition deed (বণ্টননামা দলিল) to guarantee uncontested title.
                """,
                'cover_image_url': 'https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=1400&q=80',
                'is_featured': True,
                'is_published': True,
            },
            {
                'title': 'Latest Stamp Duty, AIT & Registration Tax Rates for 2026 Property Transfers',
                'category': 'registration',
                'author_name': 'FoyedProperty Financial Advisory',
                'author_role': 'Real Estate Tax Counsel',
                'read_time': '6 min read',
                'summary': 'Current breakdown of government fees, Advance Income Tax (AIT), local government tax, and Sub-Registry duty structures for residential and commercial acquisitions.',
                'content': """
### Real Estate Transfer Fees & Duty Schedules (2026 Fiscal Guidelines)

Understanding the total financial outlay required beyond the purchase price is essential for realistic closing cost budgeting.

#### Overview of Registration Costs in City Corporation Areas:
1. **Stamp Duty:** 1.5% of the total deed valuation.
2. **Registration Fee:** 1.0% of the deed value.
3. **Local Government Tax:** 2.0% within City Corporation / Cantonment Board jurisdictions.
4. **Advance Income Tax (AIT / Section 53FF):** Graded according to municipal zone. In premium Dhaka zones (Gulshan, Banani, Motijheel, Dhanmondi), AIT is levied based on square footage or flat statutory slab rates.
5. **Value Added Tax (VAT):** 2.0% to 4.5% applicable primarily on new developer apartment transfers.

#### Practical Tip:
Ensure bank drafts and pay orders are prepared strictly according to the Sub-Registry Office designated treasury accounts to avoid delays on deed execution day.
                """,
                'cover_image_url': 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1400&q=80',
                'is_featured': False,
                'is_published': True,
            },
        ]

        for a_data in articles_data:
            art, created = Article.objects.get_or_create(
                title=a_data['title'],
                defaults=a_data
            )
            if created:
                self.stdout.write(f"  + Created knowledge article: {art.title}")

        self.stdout.write(self.style.SUCCESS("FoyedProperty database seeding completed successfully!"))
