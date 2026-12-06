from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone

class WhatsAppCustomer(models.Model):
    STATUS_CHOICES = [
        ('bot_active', 'AI Bot Active'),
        ('needs_human', 'Needs Human Handover'),
        ('human_agent', 'Human Agent Engaged'),
        ('resolved', 'Resolved'),
    ]

    phone_number = models.CharField(max_length=30, unique=True, db_index=True, help_text="Customer WhatsApp phone number in E.164 format without symbols (e.g. 8801712345678)")
    wa_id = models.CharField(max_length=50, blank=True, db_index=True, help_text="Meta WhatsApp ID")
    profile_name = models.CharField(max_length=150, blank=True, help_text="Name from WhatsApp user profile")
    email = models.EmailField(blank=True, help_text="Email address captured during chat")
    
    # Conversational State Machine Context
    context_state = models.CharField(max_length=50, default='idle', help_text="Current step in conversation (idle, booking_service, booking_name, etc.)")
    context_data = models.JSONField(default=dict, blank=True, help_text="Volatile conversational buffer for multi-turn requests")
    
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='bot_active', db_index=True)
    assigned_agent = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL, related_name='assigned_whatsapp_chats')
    notes = models.TextField(blank=True, help_text="Internal staff notes regarding this client")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_interaction_at = models.DateTimeField(default=timezone.now, db_index=True)

    class Meta:
        verbose_name = "WhatsApp Customer"
        verbose_name_plural = "WhatsApp Customers"
        ordering = ['-last_interaction_at']

    def __str__(self):
        name = self.profile_name or "Client"
        return f"{name} ({self.phone_number})"

    @property
    def unread_inbound_count(self):
        return self.messages.filter(direction='inbound', status='received').count()

    def get_recent_requests(self):
        from consultancy.models import ConsultationRequest
        # Match by phone ending or exact
        clean_phone = self.phone_number.replace('+', '').strip()
        last_digits = clean_phone[-10:] if len(clean_phone) >= 10 else clean_phone
        return ConsultationRequest.objects.filter(client_phone__icontains=last_digits).order_by('-created_at')


class WhatsAppMessage(models.Model):
    DIRECTION_CHOICES = [
        ('inbound', 'Inbound (From Customer)'),
        ('outbound', 'Outbound (To Customer)'),
    ]

    STATUS_CHOICES = [
        ('received', 'Received'),
        ('sent', 'Sent'),
        ('delivered', 'Delivered'),
        ('read', 'Read'),
        ('failed', 'Failed'),
    ]

    SENDER_CHOICES = [
        ('customer', 'Customer'),
        ('bot', 'AI Assistant'),
        ('human_agent', 'Support Staff / Admin'),
        ('system', 'System Event'),
    ]

    customer = models.ForeignKey(WhatsAppCustomer, on_delete=models.CASCADE, related_name='messages')
    direction = models.CharField(max_length=10, choices=DIRECTION_CHOICES, db_index=True)
    message_id = models.CharField(max_length=120, blank=True, null=True, unique=True, db_index=True, help_text="Meta Graph message ID (wamid.HBgM...)")
    message_type = models.CharField(max_length=30, default='text', choices=[
        ('text', 'Text Message'),
        ('interactive', 'Interactive Menu / Button'),
        ('button_reply', 'Quick Reply Button Click'),
        ('image', 'Image'),
        ('document', 'Document'),
        ('location', 'Location'),
        ('system', 'Internal System Note'),
    ])
    body = models.TextField(help_text="Message body content")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='received')
    sender_type = models.CharField(max_length=20, choices=SENDER_CHOICES, default='customer')
    raw_payload = models.JSONField(default=dict, blank=True, help_text="Full JSON payload received from or sent to Meta webhook")
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        verbose_name = "WhatsApp Message"
        verbose_name_plural = "WhatsApp Messages"
        ordering = ['created_at']

    def __str__(self):
        arrow = "← In" if self.direction == 'inbound' else "→ Out"
        return f"{arrow} [{self.created_at.strftime('%H:%M')}] {self.customer.phone_number}: {self.body[:40]}"
