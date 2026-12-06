import json
from django import forms
from django.contrib import admin
from django.utils.html import format_html
from django.urls import reverse
from .models import Professional, ProfessionalApplication

class ProfessionalAdminForm(forms.ModelForm):
    specialties = forms.CharField(
        widget=forms.Textarea(attrs={
            'rows': 3,
            'placeholder': 'Enter specialties separated by comma (e.g. Title Vetting, RAJUK Approval, High Court Litigation) or JSON array'
        }),
        required=False,
        help_text="Enter specialties separated by commas or newlines (e.g. Title Vetting, Property Law). No JSON brackets required!"
    )

    class Meta:
        model = Professional
        fields = '__all__'

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance and self.instance.pk and self.instance.specialties:
            if isinstance(self.instance.specialties, list):
                self.fields['specialties'].initial = ', '.join(self.instance.specialties)
            elif isinstance(self.instance.specialties, str):
                self.fields['specialties'].initial = self.instance.specialties

    def clean_specialties(self):
        val = self.cleaned_data.get('specialties', '')
        if not val:
            return []
        if isinstance(val, list):
            return val
        text = str(val).strip()
        if not text:
            return []
        if text.startswith('[') and text.endswith(']'):
            try:
                parsed = json.loads(text)
                if isinstance(parsed, list):
                    return [str(s).strip() for s in parsed if str(s).strip()]
            except Exception:
                pass
        return [s.strip() for s in text.replace('\n', ',').split(',') if s.strip()]


@admin.register(Professional)
class ProfessionalAdmin(admin.ModelAdmin):
    form = ProfessionalAdminForm
    list_display = (
        'avatar_preview', 'name', 'profession_badge', 'title', 'location', 'rating_stars',
        'cases_solved', 'is_verified', 'is_active', 'badge', 'admin_actions'
    )
    list_filter = ('profession', 'is_verified', 'is_active', 'location')
    search_fields = ('name', 'title', 'firm_name', 'license_number', 'bio')
    prepopulated_fields = {'slug': ('name',)}
    list_editable = ('is_verified', 'is_active', 'badge')
    actions = ['verify_professionals', 'remove_verification', 'activate_specialists', 'deactivate_specialists', 'delete_selected_professionals']

    def view_on_site(self, obj):
        return f"/professional-profile.html?id={obj.pk}"

    fieldsets = (
        ('👤 Professional Specialist Profile', {
            'fields': (
                'name',
                'slug',
                ('profession', 'title'),
                'firm_name',
                'location',
            )
        }),
        ('🏅 Credential & Verification Badge', {
            'fields': (
                ('license_number', 'is_verified', 'is_active', 'badge'),
                ('experience_years', 'rating', 'review_count', 'cases_solved'),
                'fee_rate',
            )
        }),
        ('📞 Direct Contact & Details', {
            'fields': (
                ('email', 'phone'),
                ('avatar_url', 'image'),
                'specialties',
                'bio',
            )
        }),
    )

    @admin.display(description="Quick Actions")
    def admin_actions(self, obj):
        change_url = reverse('admin:professionals_professional_change', args=[obj.pk])
        delete_url = reverse('admin:professionals_professional_delete', args=[obj.pk])
        profile_url = f"/professional-profile.html?id={obj.pk}"
        return format_html(
            '<div style="display:inline-flex; gap:6px; align-items:center; white-space:nowrap;">'
            '<a href="{}" class="button" style="background:#0284c7; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Edit specialist profile">✏️ Edit</a>'
            '<a href="{}" target="_blank" class="button" style="background:#059669; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="View specialist profile on UI">🌐 View on UI</a>'
            '<a href="{}" class="button" style="background:#dc2626; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Delete specialist profile">🗑️ Delete</a>'
            '</div>',
            change_url, profile_url, delete_url
        )

    @admin.display(description="Avatar")
    def avatar_preview(self, obj):
        url = ""
        if obj.image:
            try:
                url = obj.image.url
            except Exception:
                url = ""
        if not url:
            url = obj.avatar_url or "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"
        return format_html(
            '<img src="{}" style="width:34px; height:34px; border-radius:50%; object-fit:cover; border:1.5px solid rgba(212,175,55,0.7); box-shadow:0 1px 4px rgba(0,0,0,0.15);" />',
            url
        )

    @admin.display(description="Profession")
    def profession_badge(self, obj):
        colors = {
            'lawyer': '#0284c7',
            'architect': '#10b981',
            'surveyor': '#f59e0b',
            'agent': '#8b5cf6',
        }
        color = colors.get(obj.profession, '#64748b')
        label = obj.get_profession_display() if hasattr(obj, 'get_profession_display') else obj.profession
        return format_html(
            '<span style="background:{}; color:#fff; padding:3px 8px; border-radius:4px; font-weight:700; font-size:11px;">{}</span>',
            color, label.upper()
        )

    @admin.display(description="Rating")
    def rating_stars(self, obj):
        return format_html(
            '<span style="color:#d4af37; font-weight:700;">★ {}</span> <span style="font-size:11px; color:#94a3b8;">({} reviews)</span>',
            obj.rating, obj.review_count
        )

    @admin.action(description="✓ Verify selected professional credentials")
    def verify_professionals(self, request, queryset):
        queryset.update(is_verified=True, badge='VERIFIED PRO')

    @admin.action(description="Revoke verification badge")
    def remove_verification(self, request, queryset):
        queryset.update(is_verified=False, badge='')

    @admin.action(description="✓ Activate & publish selected specialists to frontend")
    def activate_specialists(self, request, queryset):
        queryset.update(is_active=True)

    @admin.action(description="Deactivate & hide selected specialists from frontend")
    def deactivate_specialists(self, request, queryset):
        queryset.update(is_active=False)

    @admin.action(description="🗑️ Delete selected professionals permanently")
    def delete_selected_professionals(self, request, queryset):
        count = queryset.count()
        queryset.delete()
        self.message_user(request, f"{count} specialist(s) deleted permanently.")


@admin.register(ProfessionalApplication)
class ProfessionalApplicationAdmin(admin.ModelAdmin):
    list_display = (
        'applicant_name', 'profession', 'regulatory_board',
        'license_number', 'years_of_practice', 'status', 'created_at', 'admin_actions'
    )
    list_filter = ('profession', 'status', 'regulatory_board', 'created_at')
    search_fields = ('applicant_name', 'applicant_email', 'applicant_phone', 'license_number', 'firm_or_chamber')
    list_editable = ('status',)
    readonly_fields = ('created_at', 'updated_at')
    actions = ['approve_and_enroll', 'reject_application', 'delete_selected_applications']

    fieldsets = (
        ('👤 Applicant Identity', {
            'fields': (
                ('applicant_name', 'applicant_email', 'applicant_phone'),
            )
        }),
        ('📜 Professional License & Board Credentials (Audit Desk)', {
            'fields': (
                ('profession', 'regulatory_board'),
                ('license_number', 'years_of_practice'),
                'firm_or_chamber',
                'verification_document_url',
            )
        }),
        ('🛡️ Audit Status & Determination', {
            'fields': (
                'status',
                'audit_notes',
            )
        }),
        ('⏱️ Submission Log', {
            'classes': ('collapse',),
            'fields': (
                ('created_at', 'updated_at'),
            )
        }),
    )

    @admin.display(description="Quick Actions")
    def admin_actions(self, obj):
        change_url = reverse('admin:professionals_professionalapplication_change', args=[obj.pk])
        delete_url = reverse('admin:professionals_professionalapplication_delete', args=[obj.pk])
        return format_html(
            '<div style="display:inline-flex; gap:6px; align-items:center; white-space:nowrap;">'
            '<a href="{}" class="button" style="background:#0284c7; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Edit application">✏️ Edit</a>'
            '<a href="{}" class="button" style="background:#dc2626; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Delete application">🗑️ Delete</a>'
            '</div>',
            change_url, delete_url
        )

    @admin.action(description="✓ Approve & Auto-Enroll into Professional Directory")
    def approve_and_enroll(self, request, queryset):
        enrolled_count = 0
        for app in queryset:
            if app.status != 'approved':
                Professional.objects.get_or_create(
                    license_number=app.license_number,
                    defaults={
                        'name': app.applicant_name,
                        'profession': app.profession,
                        'title': f"{app.get_profession_display()} at {app.firm_or_chamber or 'Private Chamber'}",
                        'firm_name': app.firm_or_chamber,
                        'experience_years': app.years_of_practice,
                        'email': app.applicant_email,
                        'phone': app.applicant_phone,
                        'is_verified': True,
                        'badge': 'VERIFIED PRO',
                    }
                )
                enrolled_count += 1
        queryset.update(status='approved')
        self.message_user(request, f"{enrolled_count} specialist(s) approved and published to the Professional Directory.")

    @admin.action(description="✕ Reject Application")
    def reject_application(self, request, queryset):
        count = queryset.update(status='rejected')
        self.message_user(request, f"{count} application(s) marked as Rejected.")

    @admin.action(description="🗑️ Delete selected applications permanently")
    def delete_selected_applications(self, request, queryset):
        count = queryset.count()
        queryset.delete()
        self.message_user(request, f"{count} application(s) deleted permanently.")
