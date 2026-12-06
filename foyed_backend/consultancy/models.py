from django.db import models
from django.utils.text import slugify

class ConsultancyService(models.Model):
    TRACK_CHOICES = [
        ('land', 'Land & Mouza Advisory'),
        ('plot', 'Plot & Layout Feasibility'),
        ('flat', 'Apartment & Flat Handover'),
        ('house', 'Private House & Villa'),
        ('valuation', 'Certified Property Valuation'),
        ('legal', 'Deeds, Vetting & Title Verification'),
    ]

    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    track = models.CharField(max_length=30, choices=TRACK_CHOICES, default='land')
    tagline = models.CharField(max_length=255, blank=True)
    description = models.TextField()
    pricing = models.CharField(max_length=100, default="From $250 / case")
    turnaround_time = models.CharField(max_length=100, default="2-4 business days")
    deliverables = models.JSONField(default=list, blank=True, help_text="Array of deliverable bullet points")
    icon = models.CharField(max_length=50, default="ti ti-briefcase", help_text="Tabler icon class name")
    badge = models.CharField(max_length=50, blank=True, default="POPULAR")
    is_active = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Consultancy Service"
        verbose_name_plural = "Consultancy Services"
        ordering = ['order', 'title']

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.title)
            slug = base_slug
            counter = 1
            while ConsultancyService.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1
            self.slug = slug
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.title} ({self.get_track_display()})"


class ConsultationRequest(models.Model):
    STATUS_CHOICES = [
        ('new', 'New Request'),
        ('reviewing', 'Under Review'),
        ('scheduled', 'Appointment Scheduled'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]
    MEETING_CHOICES = [
        ('virtual', 'Virtual Video Call (Zoom/Meet)'),
        ('office', 'In-Person (HQ Office)'),
        ('onsite', 'On-Site Property Inspection'),
    ]

    service = models.ForeignKey(ConsultancyService, on_delete=models.SET_NULL, null=True, blank=True, related_name='requests')
    service_name = models.CharField(max_length=200, blank=True, help_text="Track or service selected by user")
    client_name = models.CharField(max_length=150)
    client_email = models.EmailField()
    client_phone = models.CharField(max_length=50)
    property_location = models.CharField(max_length=255, blank=True)
    preferred_date = models.DateField(null=True, blank=True)
    preferred_time = models.CharField(max_length=50, blank=True)
    meeting_mode = models.CharField(max_length=20, choices=MEETING_CHOICES, default='virtual')
    deed_numbers = models.CharField(max_length=255, blank=True, help_text="Khatian / CS / RS / BS reference numbers")
    notes = models.TextField(blank=True, help_text="Client briefing / problem description")
    assigned_consultant = models.CharField(max_length=150, blank=True)
    confirmation_sent = models.BooleanField(default=False, help_text="Whether official booking confirmation was dispatched")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='new')
    admin_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Consultation Request"
        verbose_name_plural = "Consultation Requests"
        ordering = ['-created_at']

    def __str__(self):
        return f"Request #{self.id} - {self.client_name} ({self.service_name or 'General'})"
