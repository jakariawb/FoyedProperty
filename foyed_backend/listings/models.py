from django.db import models
from django.utils.text import slugify
from django.utils import timezone
from django.contrib.auth.models import User

class Category(models.Model):
    """
    Property Category Model: Apartment, House, Land, Villa, Commercial, Penthouse, etc.
    """
    name = models.CharField(max_length=100, unique=True, help_text="Category name e.g. Apartment, House, Land, Villa")
    slug = models.SlugField(max_length=120, unique=True, blank=True)
    icon = models.CharField(max_length=60, default="ti ti-building", blank=True, help_text="Tabler / FontAwesome icon class name")
    description = models.TextField(blank=True, help_text="Brief description of the property category")
    is_active = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Property Category"
        verbose_name_plural = "Property Categories"
        ordering = ['order', 'name']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Property(models.Model):
    CATEGORY_CHOICES = [
        ('buy', 'For Sale'),
        ('rent', 'For Rent'),
        ('lease', 'Commercial Lease'),
    ]
    PROPERTY_TYPE_CHOICES = [
        ('penthouse', 'Penthouse'),
        ('villa', 'Villa / Private Estate'),
        ('apartment', 'Luxury Apartment'),
        ('commercial', 'Commercial / Office'),
        ('plot', 'Land / Plot'),
        ('land', 'Land'),
        ('residential_land', 'Residential Land'),
        ('commercial_land', 'Commercial Land'),
        ('agricultural_land', 'Agricultural Land'),
        ('industrial_land', 'Industrial Land'),
        ('flat', 'Flat'),
        ('house', 'House'),
        ('duplex', 'Duplex House'),
        ('commercial_building', 'Commercial Building'),
        ('shop', 'Shop / Retail'),
        ('office', 'Office Suite'),
        ('warehouse', 'Warehouse / Storage'),
        ('industrial', 'Industrial Property'),
        ('development_project', 'Development Project'),
    ]
    STATUS_CHOICES = [
        ('active', 'Active Listing'),
        ('pending', 'Pending Moderation'),
        ('rejected', 'Rejected'),
        ('sold', 'Sold / Leased'),
    ]
    BADGE_CHOICES = [
        ('none', 'Standard Listing'),
        ('verified', '✓ VERIFIED PROPERTY'),
        ('trophy', '★ EXCLUSIVE TROPHY'),
        ('hot', '🔥 HOT INVESTMENT'),
    ]

    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True, blank=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='buy', help_text="Transaction type (buy, rent, lease)")
    property_category = models.ForeignKey(
        Category, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='properties', help_text="Property Category (Apartment, House, Land, Villa, etc.)"
    )
    property_type = models.CharField(max_length=50, choices=PROPERTY_TYPE_CHOICES, default='apartment')
    price = models.DecimalField(max_digits=14, decimal_places=2)
    currency = models.CharField(max_length=10, default='USD')

    # Location
    address = models.CharField(max_length=255)
    city = models.CharField(max_length=100)
    country = models.CharField(max_length=100)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)

    # Details & Specifications
    bedrooms = models.PositiveIntegerField(default=1)
    bathrooms = models.PositiveIntegerField(default=1)
    area_sqft = models.PositiveIntegerField(default=1000, help_text="Floor space in square feet")
    parking_spaces = models.PositiveIntegerField(default=1)
    year_built = models.PositiveIntegerField(null=True, blank=True)
    furnishing = models.CharField(max_length=50, blank=True, default='Fully Furnished')
    hoa_monthly = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True, help_text="Monthly HOA/Service Charge")
    property_tax_annual = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True, help_text="Annual Property Tax")
    description = models.TextField(blank=True)
    amenities = models.JSONField(default=list, blank=True)

    # Media
    image = models.ImageField(upload_to='properties/', blank=True, null=True)
    image_url = models.URLField(max_length=500, blank=True, help_text="Direct primary image URL")
    gallery_images = models.JSONField(default=list, blank=True, help_text="Array of image URLs for gallery slider")
    video_url = models.URLField(max_length=500, blank=True)
    virtual_tour_url = models.URLField(max_length=500, blank=True, help_text="3D Matterport / Virtual Tour URL")

    # Verification & Moderation Badges
    badge_type = models.CharField(max_length=30, choices=BADGE_CHOICES, default='none')
    is_featured = models.BooleanField(default=False)
    is_verified = models.BooleanField(default=False)
    deed_reference = models.CharField(max_length=100, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    moderator_notes = models.TextField(blank=True)

    # Contact / Submitter
    owner_name = models.CharField(max_length=150, blank=True)
    owner_email = models.EmailField(blank=True)
    owner_phone = models.CharField(max_length=50, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Property Listing"
        verbose_name_plural = "Property Listings"
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.title)
            slug = base_slug
            counter = 1
            while Property.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1
            self.slug = slug

        # Sync verification badge
        if self.is_verified and self.badge_type == 'none':
            self.badge_type = 'verified'
        elif self.badge_type in ['verified', 'trophy']:
            self.is_verified = True

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.title} (${self.price:,.0f})"


class PropertyImage(models.Model):
    """
    Property Image Model: Multiple gallery images associated with a single Property.
    """
    property = models.ForeignKey(
        Property, on_delete=models.CASCADE,
        related_name='property_images', help_text="Parent Property Listing"
    )
    image = models.ImageField(upload_to='properties/gallery/', blank=True, null=True)
    image_url = models.URLField(max_length=500, blank=True, help_text="Direct URL to hosted image")
    caption = models.CharField(max_length=150, blank=True, help_text="e.g. Master Suite, Rooftop Infinity Pool")
    is_primary = models.BooleanField(default=False, help_text="Mark as primary thumbnail")
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Property Image"
        verbose_name_plural = "Property Images"
        ordering = ['order', 'id']

    def __str__(self):
        return f"Image #{self.id} for {self.property.title} ({self.caption or 'Gallery'})"


class PropertyInquiry(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending Review'),
        ('confirmed', 'Confirmed / Scheduled'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
        ('new', 'New Lead / Inquiry'),
        ('contacted', 'Contacted / Follow Up'),
        ('offer_made', 'Offer Made'),
        ('closed', 'Closed / Deal Signed'),
    ]

    property = models.ForeignKey(
        Property, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='inquiries', help_text="Selected Property Listing"
    )
    property_title = models.CharField(max_length=255, help_text="Selected Property Name")
    property_price = models.DecimalField(max_digits=14, decimal_places=2, null=True, blank=True)
    property_location = models.CharField(max_length=255, blank=True)

    # Customer Details
    customer_name = models.CharField(max_length=150)
    customer_email = models.EmailField()
    customer_phone = models.CharField(max_length=50)

    # Showing Details
    tour_type = models.CharField(max_length=50, default='In-Person Tour')
    preferred_date = models.DateField(null=True, blank=True)
    preferred_time = models.CharField(max_length=50, blank=True, default='10:00 AM')
    message = models.TextField(blank=True, help_text="Customer message or notes")

    assigned_agent = models.CharField(max_length=150, blank=True, help_text="Agent assigned to conduct showing")
    status = models.CharField(max_length=25, choices=STATUS_CHOICES, default='pending')
    admin_notes = models.TextField(blank=True, help_text="Internal notes by sales / agent")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Property Showing & Tour Request"
        verbose_name_plural = "Property Showing & Tour Requests"
        ordering = ['-created_at']

    def __str__(self):
        return f"Tour Request #{self.id}: {self.customer_name} -> {self.property_title}"


class UserProfile(models.Model):
    ROLE_CHOICES = [
        ('admin', 'Super Admin'),
        ('moderator', 'Listing & Deed Moderator'),
        ('agent', 'Specialist / Listing Agent'),
        ('buyer', 'Buyer / Client'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='buyer')
    phone = models.CharField(max_length=50, blank=True)
    company_name = models.CharField(max_length=150, blank=True)
    agent_rating = models.DecimalField(max_digits=3, decimal_places=2, default=5.00)
    agent_review_count = models.PositiveIntegerField(default=0)
    license_number = models.CharField(max_length=100, blank=True)
    avatar_url = models.URLField(max_length=500, blank=True)
    is_email_verified = models.BooleanField(default=False, help_text="True if Gmail OTP verification completed")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "User Profile & RBAC Role"
        verbose_name_plural = "User Profiles & RBAC Roles"

    def __str__(self):
        return f"{self.user.username} ({self.get_role_display()})"


class SavedSearch(models.Model):
    user_email = models.EmailField()
    name = models.CharField(max_length=150)
    criteria = models.JSONField(default=dict)
    alert_frequency = models.CharField(max_length=20, default='instant')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Saved Search Alert"
        verbose_name_plural = "Saved Search Alerts"

    def __str__(self):
        return f"{self.name} ({self.user_email})"


class EmailOTP(models.Model):
    """
    Secure 6-digit OTP verification records for Gmail ownership verification.
    Stores SHA-256 hashed OTPs to ensure codes are never stored in plain-text.
    """
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='email_otps', null=True, blank=True)
    email = models.EmailField(db_index=True)
    otp_hash = models.CharField(max_length=128, help_text="SHA-256 hash of the 6-digit OTP")
    attempts = models.PositiveSmallIntegerField(default=0, help_text="Count of incorrect attempts")
    max_attempts = models.PositiveSmallIntegerField(default=5, help_text="Max allowed incorrect attempts")
    is_used = models.BooleanField(default=False, help_text="True once successfully verified")
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(help_text="Exact expiration timestamp (5 minutes from creation)")

    class Meta:
        ordering = ['-created_at']
        verbose_name = "Email OTP Verification"
        verbose_name_plural = "Email OTP Verifications"
        indexes = [
            models.Index(fields=['email', 'is_used', 'expires_at']),
        ]

    def is_expired(self):
        return timezone.now() > self.expires_at

    def can_attempt(self):
        return not self.is_used and not self.is_expired() and self.attempts < self.max_attempts

    def __str__(self):
        status = "Used" if self.is_used else ("Expired" if self.is_expired() else "Active")
        return f"OTP for {self.email} ({status})"


class PasswordResetToken(models.Model):
    """
    Secure time-limited, single-use password reset tokens.
    Stores SHA-256 hashed tokens so raw tokens are never exposed in database dumps.
    """
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='password_reset_tokens')
    token_hash = models.CharField(max_length=128, db_index=True, help_text="SHA-256 hash of the secure reset token")
    is_used = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(help_text="Expiration timestamp (15 minutes from creation)")

    class Meta:
        ordering = ['-created_at']
        verbose_name = "Password Reset Token"
        verbose_name_plural = "Password Reset Tokens"
        indexes = [
            models.Index(fields=['token_hash', 'is_used', 'expires_at']),
        ]

    def is_expired(self):
        return timezone.now() > self.expires_at

    def __str__(self):
        status = "Used" if self.is_used else ("Expired" if self.is_expired() else "Active")
        return f"Reset Token for {self.user.username} ({status})"
