from django.db import models
from django.utils.text import slugify

class Professional(models.Model):
    SPECIALTY_CHOICES = [
        ('lawyer', 'Property Lawyer & Legal Counsel'),
        ('architect', 'Chartered Architect'),
        ('engineer', 'Civil & Structural Engineer'),
        ('consultant', 'Real Estate Investment Advisor'),
        ('broker', 'Certified Luxury Broker'),
    ]

    name = models.CharField(max_length=150)
    slug = models.SlugField(max_length=180, unique=True, blank=True)
    profession = models.CharField(max_length=30, choices=SPECIALTY_CHOICES, default='lawyer')
    title = models.CharField(max_length=200, help_text="e.g. Senior Partner, Supreme Court Advocate")
    firm_name = models.CharField(max_length=200, blank=True)
    location = models.CharField(max_length=150, default="Dhaka, Bangladesh")
    experience_years = models.PositiveIntegerField(default=5)
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=4.90)
    review_count = models.PositiveIntegerField(default=12)
    cases_solved = models.PositiveIntegerField(default=85)
    license_number = models.CharField(max_length=100, blank=True, help_text="Bar Council / IAB / IEB Registration")
    is_verified = models.BooleanField(default=True, help_text="Designates whether this specialist has audited credentials.")
    is_active = models.BooleanField(default=True, db_index=True, help_text="Designates whether this specialist is actively listed on frontend.")
    badge = models.CharField(max_length=50, blank=True, default="VERIFIED PRO")
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=50, blank=True)
    avatar_url = models.URLField(max_length=500, blank=True, help_text="External image URL")
    image = models.ImageField(upload_to='professionals/', blank=True, null=True, help_text="Direct profile photo upload")
    bio = models.TextField(blank=True)
    specialties = models.JSONField(default=list, blank=True, help_text="Core competency badges")
    fee_rate = models.CharField(max_length=100, blank=True, default="Consultation from $75")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Professional Specialist"
        verbose_name_plural = "Professional Specialists"
        ordering = ['-id']

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.name, allow_unicode=True)
            if not base_slug:
                base_slug = f"specialist-{self.profession or 'pro'}"
            slug = base_slug
            counter = 1
            while Professional.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1
            self.slug = slug
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} - {self.get_profession_display()} ({self.rating}★)"


class ProfessionalApplication(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending Verification'),
        ('approved', 'Approved & Listed'),
        ('rejected', 'Rejected'),
    ]

    applicant_name = models.CharField(max_length=150)
    applicant_email = models.EmailField()
    applicant_phone = models.CharField(max_length=50)
    profession = models.CharField(max_length=30, choices=Professional.SPECIALTY_CHOICES)
    license_number = models.CharField(max_length=100)
    regulatory_board = models.CharField(max_length=150, help_text="e.g. Bangladesh Bar Council / IAB / IEB")
    years_of_practice = models.PositiveIntegerField(default=3)
    firm_or_chamber = models.CharField(max_length=200, blank=True)
    verification_document_url = models.URLField(max_length=500, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    audit_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Professional Application"
        verbose_name_plural = "Professional Applications"
        ordering = ['-created_at']

    def __str__(self):
        return f"Application: {self.applicant_name} ({self.get_profession_display()}) - {self.status}"
