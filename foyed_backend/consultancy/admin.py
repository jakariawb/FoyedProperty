from django.contrib import admin
from django.utils.html import format_html
from django.utils.safestring import mark_safe
from django.urls import reverse
from .models import ConsultancyService, ConsultationRequest

@admin.register(ConsultancyService)
class ConsultancyServiceAdmin(admin.ModelAdmin):
    list_display = ('title', 'track', 'pricing', 'turnaround_time', 'badge_preview', 'is_active', 'order', 'admin_actions')
    list_filter = ('track', 'is_active')
    search_fields = ('title', 'tagline', 'description')
    prepopulated_fields = {'slug': ('title',)}
    list_editable = ('order', 'is_active')
    actions = ['activate_services', 'deactivate_services', 'delete_selected_services']

    @admin.display(description="Badge")
    def badge_preview(self, obj):
        if obj.badge:
            return format_html(
                '<span style="background:rgba(212,175,55,0.2); color:#d4af37; padding:3px 8px; border-radius:4px; font-weight:700; font-size:11px;">{}</span>',
                obj.badge
            )
        return "-"

    @admin.display(description="Quick Actions")
    def admin_actions(self, obj):
        change_url = reverse('admin:consultancy_consultancyservice_change', args=[obj.pk])
        delete_url = reverse('admin:consultancy_consultancyservice_delete', args=[obj.pk])
        return format_html(
            '<div style="display:inline-flex; gap:6px; align-items:center; white-space:nowrap;">'
            '<a href="{}" class="button" style="background:#0284c7; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Edit service">✏️ Edit</a>'
            '<a href="{}" class="button" style="background:#dc2626; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Delete service">🗑️ Delete</a>'
            '</div>',
            change_url, delete_url
        )

    @admin.action(description="✓ Activate selected services")
    def activate_services(self, request, queryset):
        count = queryset.update(is_active=True)
        self.message_user(request, f"{count} service(s) marked as active.")

    @admin.action(description="Deactivate selected services")
    def deactivate_services(self, request, queryset):
        count = queryset.update(is_active=False)
        self.message_user(request, f"{count} service(s) deactivated.")

    @admin.action(description="🗑️ Delete selected services permanently")
    def delete_selected_services(self, request, queryset):
        count = queryset.count()
        queryset.delete()
        self.message_user(request, f"{count} service(s) deleted permanently.")


@admin.register(ConsultationRequest)
class ConsultationRequestAdmin(admin.ModelAdmin):
    list_display = (
        'id', 'client_dossier', 'service_display',
        'meeting_mode_badge', 'preferred_schedule', 'assigned_specialist',
        'status_badge', 'confirmation_sent', 'created_at', 'admin_actions'
    )
    list_filter = ('status', 'confirmation_sent', 'meeting_mode', 'preferred_date', 'created_at')
    search_fields = ('client_name', 'client_email', 'client_phone', 'service_name', 'property_location', 'deed_numbers', 'assigned_consultant')
    list_editable = ('confirmation_sent',)
    readonly_fields = ('created_at', 'updated_at')
    ordering = ('-created_at',)
    actions = ['confirm_appointment', 'mark_as_completed', 'cancel_appointment', 'delete_selected_requests']

    fieldsets = (
        ('👤 Client Contact Details', {
            'fields': (
                ('client_name', 'client_email', 'client_phone'),
            )
        }),
        ('📑 Advisory Track & Scope', {
            'fields': (
                'service',
                'service_name',
                'property_location',
                'deed_numbers',
                'notes',
            )
        }),
        ('📅 Admin Appointments Portal (Schedule & Dispatch)', {
            'fields': (
                'meeting_mode',
                ('preferred_date', 'preferred_time'),
                ('assigned_consultant', 'confirmation_sent'),
                'status',
                'admin_notes',
            )
        }),
        ('⏱️ Timestamps', {
            'classes': ('collapse',),
            'fields': (
                ('created_at', 'updated_at'),
            )
        }),
    )

    @admin.display(description="Client Dossier")
    def client_dossier(self, obj):
        name = obj.client_name or "Private Client"
        contact_items = []
        if obj.client_phone:
            contact_items.append(
                format_html(
                    '<div style="margin-top:3px;"><a href="tel:{}" style="color:#0284c7; text-decoration:none; font-weight:600; font-size:12px;">📞 {}</a></div>',
                    obj.client_phone, obj.client_phone
                )
            )
        if obj.client_email:
            contact_items.append(
                format_html(
                    '<div><a href="mailto:{}" style="color:#64748b; text-decoration:none; font-size:11px;">✉️ {}</a></div>',
                    obj.client_email, obj.client_email
                )
            )
        contact_html = mark_safe("".join(contact_items))
        return format_html(
            '<div><div style="font-weight:700; color:#0f172a; font-size:13px;">{}</div>{}</div>',
            name,
            contact_html
        )

    @admin.display(description="Service & Asset")
    def service_display(self, obj):
        svc = obj.service_name or (obj.service.title if obj.service else "Advisory Session")
        loc = obj.property_location or "Confidential Asset"
        return format_html(
            '<div><div style="font-weight:600; color:#1e293b; font-size:12px;">{}</div><div style="font-size:11px; color:#64748b; margin-top:2px;">📍 {}</div></div>',
            svc, loc
        )

    @admin.display(description="Schedule")
    def preferred_schedule(self, obj):
        d = str(obj.preferred_date) if obj.preferred_date else "Flexible"
        t = obj.preferred_time or "To arrange"
        return format_html(
            '<div style="font-size:12px;"><div style="font-weight:600; color:#334155;">📅 {}</div><div style="color:#64748b; font-size:11px;">⏰ {}</div></div>',
            d, t
        )

    @admin.display(description="Assigned Specialist")
    def assigned_specialist(self, obj):
        if obj.assigned_consultant:
            return format_html(
                '<span style="background:#f8fafc; border:1px solid #cbd5e1; color:#0f172a; padding:4px 8px; border-radius:6px; font-weight:600; font-size:11px;">👤 {}</span>',
                obj.assigned_consultant
            )
        return mark_safe(
            '<span style="background:#fffbeb; border:1px dashed #f59e0b; color:#b45309; padding:3px 8px; border-radius:6px; font-size:11px; font-weight:600;">⚠️ Unassigned</span>'
        )

    @admin.display(description="Status")
    def status_badge(self, obj):
        status_styles = {
            'new': ('#d97706', '#fef3c7', '● New Request'),
            'pending': ('#b45309', '#fef3c7', '● Needs Review'),
            'scheduled': ('#0369a1', '#e0f2fe', '✓ Scheduled'),
            'in_progress': ('#6d28d9', '#ede9fe', '⏳ In Progress'),
            'completed': ('#065f46', '#d1fae5', '✓ Completed'),
            'cancelled': ('#475569', '#f1f5f9', '✕ Cancelled'),
        }
        color, bg, label = status_styles.get(obj.status, ('#475569', '#f1f5f9', str(obj.status).upper()))
        return format_html(
            '<span style="background:{}; color:{}; padding:4px 10px; border-radius:999px; font-weight:700; font-size:11px; display:inline-flex; align-items:center; gap:4px; border:1px solid {}40;">{}</span>',
            bg, color, color, label
        )

    @admin.display(description="Mode")
    def meeting_mode_badge(self, obj):
        modes = {
            'video_call': ('#0284c7', '#e0f2fe', '📹 Video'),
            'in_person': ('#059669', '#d1fae5', '🏛️ Boardroom'),
            'phone': ('#7c3aed', '#ede9fe', '📞 Phone'),
        }
        color, bg, label = modes.get(obj.meeting_mode, ('#64748b', '#f1f5f9', str(obj.meeting_mode).title()))
        return format_html(
            '<span style="background:{}; color:{}; padding:3px 8px; border-radius:6px; font-weight:700; font-size:11px;">{}</span>',
            bg, color, label
        )

    @admin.display(description="Quick Actions")
    def admin_actions(self, obj):
        change_url = reverse('admin:consultancy_consultationrequest_change', args=[obj.pk])
        delete_url = reverse('admin:consultancy_consultationrequest_delete', args=[obj.pk])
        return format_html(
            '<div style="display:inline-flex; gap:6px; align-items:center; white-space:nowrap;">'
            '<a href="{}" class="button" style="background:#0284c7; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Edit request">✏️ Edit</a>'
            '<a href="{}" class="button" style="background:#dc2626; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Delete request">🗑️ Delete</a>'
            '</div>',
            change_url, delete_url
        )

    @admin.action(description="✓ Confirm Appointment & Mark Scheduled")
    def confirm_appointment(self, request, queryset):
        count = queryset.update(status='scheduled', confirmation_sent=True)
        self.message_user(request, f"{count} appointment(s) CONFIRMED with confirmation notification.")

    @admin.action(description="✓ Mark as Completed")
    def mark_as_completed(self, request, queryset):
        count = queryset.update(status='completed')
        self.message_user(request, f"{count} appointment(s) marked as Completed.")

    @admin.action(description="✕ Cancel Appointment")
    def cancel_appointment(self, request, queryset):
        count = queryset.update(status='cancelled')
        self.message_user(request, f"{count} appointment(s) CANCELLED.")

    @admin.action(description="🗑️ Delete selected appointment requests permanently")
    def delete_selected_requests(self, request, queryset):
        count = queryset.count()
        queryset.delete()
        self.message_user(request, f"{count} appointment request(s) deleted permanently.")
