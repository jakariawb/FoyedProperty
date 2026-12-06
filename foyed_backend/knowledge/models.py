from django.db import models
from django.utils.text import slugify

class Article(models.Model):
    STATUS_CHOICES = [
        ('draft', 'Draft (Work in Progress)'),
        ('published', 'Published & Live'),
        ('scheduled', 'Scheduled Publication'),
    ]
    CATEGORY_CHOICES = [
        ('legal_deeds', 'Legal & Title Deeds Due Diligence'),
        ('market_trends', 'Market Trends & Capital Reports'),
        ('buyers_guide', "Buyer's & Investor's Due Diligence"),
        ('valuation', 'Property Valuation & Survey Standards'),
        ('land_records', 'Land Documents & Cadastral Records'),
        ('property_law', 'Property Law & Succession'),
        ('registration', 'Registration & Stamp Duty'),
    ]

    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=280, unique=True, blank=True)
    category = models.CharField(max_length=40, choices=CATEGORY_CHOICES, default='legal_deeds')
    tags = models.JSONField(default=list, blank=True, help_text="e.g. ['Title Vetting', 'CS Khatian', 'Valuation']")

    # Editorial Metadata
    author_name = models.CharField(max_length=150, default="FoyedProperty Legal Research Desk")
    author_role = models.CharField(max_length=150, default="Senior Title Counsel")
    author_avatar_url = models.URLField(max_length=500, blank=True)
    read_time = models.CharField(max_length=50, blank=True, default="6 min read")

    # Content
    summary = models.TextField(help_text="Short executive summary for cards and search snippets")
    content = models.TextField(help_text="Full article body (Supports Rich Text, Markdown and HTML)")
    cover_image_url = models.URLField(max_length=500, blank=True)

    # Publishing Workflow
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='published')
    is_featured = models.BooleanField(default=False)
    is_published = models.BooleanField(default=True)
    scheduled_at = models.DateTimeField(null=True, blank=True)
    view_count = models.PositiveIntegerField(default=0)

    published_date = models.DateField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Knowledge Article & Editorial"
        verbose_name_plural = "Knowledge Articles & Editorials"
        ordering = ['-published_date', '-id']

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.title)
            slug = base_slug
            counter = 1
            while Article.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1
            self.slug = slug

        # Auto-calculate reading time if not explicitly provided
        if self.content and (not self.read_time or self.read_time == "6 min read"):
            words = len(self.content.split())
            mins = max(1, round(words / 200))
            self.read_time = f"{mins} min read"

        # Synchronize publish flag with workflow status
        if self.status == 'published':
            self.is_published = True
        else:
            self.is_published = False

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.title} ({self.get_category_display()}) [{self.get_status_display()}]"
