from django.contrib import admin
from django.utils.html import format_html
from django.utils.safestring import mark_safe
from django.urls import path, reverse
from django.shortcuts import get_object_or_404
from django.http import HttpResponseRedirect
from django.contrib import messages
from .models import Category, Property, PropertyImage, PropertyInquiry, UserProfile, SavedSearch, EmailOTP, PasswordResetToken

class PropertyImageInline(admin.TabularInline):
    model = PropertyImage
    extra = 3
    fields = ('image', 'image_url', 'caption', 'is_primary', 'order')


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'icon_preview', 'property_count', 'is_active', 'order', 'created_at', 'admin_actions')
    list_editable = ('is_active', 'order')
    search_fields = ('name', 'slug', 'description')
    prepopulated_fields = {'slug': ('name',)}
    actions = ['activate_categories', 'deactivate_categories', 'delete_selected_categories']

    @admin.display(description="Quick Actions")
    def admin_actions(self, obj):
        change_url = reverse('admin:listings_category_change', args=[obj.pk])
        delete_url = reverse('admin:listings_category_delete', args=[obj.pk])
        return format_html(
            '<div style="display:inline-flex; gap:6px; align-items:center; white-space:nowrap;">'
            '<a href="{}" class="button" style="background:#0284c7; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Edit category">✏️ Edit</a>'
            '<a href="{}" class="button" style="background:#dc2626; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Delete category">🗑️ Delete</a>'
            '</div>',
            change_url, delete_url
        )


    @admin.display(description="Properties Count")
    def property_count(self, obj):
        count = obj.properties.count()
        return format_html('<strong>{}</strong> properties', count)

    @admin.display(description="Icon")
    def icon_preview(self, obj):
        return format_html('<code>{}</code>', obj.icon or 'none')

    @admin.action(description="✓ Activate selected categories")
    def activate_categories(self, request, queryset):
        count = queryset.update(is_active=True)
        self.message_user(request, f"{count} category/categories activated.")

    @admin.action(description="Deactivate selected categories")
    def deactivate_categories(self, request, queryset):
        count = queryset.update(is_active=False)
        self.message_user(request, f"{count} category/categories deactivated.")

    @admin.action(description="🗑️ Delete selected categories permanently")
    def delete_selected_categories(self, request, queryset):
        count = queryset.count()
        queryset.delete()
        self.message_user(request, f"{count} category/categories deleted permanently.")


@admin.register(PropertyImage)
class PropertyImageAdmin(admin.ModelAdmin):
    list_display = ('id', 'property_link', 'caption', 'is_primary', 'order', 'image_preview', 'created_at', 'admin_actions')
    list_filter = ('is_primary', 'created_at')
    search_fields = ('property__title', 'caption')
    list_editable = ('is_primary', 'order')
    actions = ['set_as_primary', 'delete_selected_images']

    @admin.display(description="Quick Actions")
    def admin_actions(self, obj):
        change_url = reverse('admin:listings_propertyimage_change', args=[obj.pk])
        delete_url = reverse('admin:listings_propertyimage_delete', args=[obj.pk])
        return format_html(
            '<div style="display:inline-flex; gap:6px; align-items:center; white-space:nowrap;">'
            '<a href="{}" class="button" style="background:#0284c7; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Edit image">✏️ Edit</a>'
            '<a href="{}" class="button" style="background:#dc2626; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Delete image">🗑️ Delete</a>'
            '</div>',
            change_url, delete_url
        )

    @admin.display(description="Property")
    def property_link(self, obj):
        return obj.property.title

    @admin.display(description="Preview")
    def image_preview(self, obj):
        url = obj.image.url if obj.image else obj.image_url
        if url:
            return format_html('<img src="{}" style="height:36px; border-radius:4px;" />', url)
        return "-"

    @admin.action(description="Set as primary cover image")
    def set_as_primary(self, request, queryset):
        count = queryset.update(is_primary=True)
        self.message_user(request, f"{count} image(s) set as primary.")

    @admin.action(description="🗑️ Delete selected images permanently")
    def delete_selected_images(self, request, queryset):
        count = queryset.count()
        queryset.delete()
        self.message_user(request, f"{count} image asset(s) deleted permanently.")


@admin.register(Property)
class PropertyAdmin(admin.ModelAdmin):
    list_display = (
        'thumbnail_preview', 'title', 'category_badge', 'property_category', 'property_type', 'formatted_price',
        'specs_summary', 'city', 'status', 'badge_type', 'is_verified', 'is_featured', 'owner_name', 'created_at', 'admin_actions'
    )
    list_display_links = ('thumbnail_preview', 'title')
    list_filter = ('status', 'badge_type', 'property_category', 'category', 'property_type', 'is_verified', 'is_featured', 'city')
    search_fields = ('title', 'address', 'city', 'description', 'deed_reference', 'owner_name', 'owner_email')
    prepopulated_fields = {'slug': ('title',)}
    list_editable = ('status', 'badge_type', 'is_verified', 'is_featured')
    readonly_fields = ('created_at', 'updated_at')
    inlines = [PropertyImageInline]
    actions = [
        'approve_listings', 'reject_listings',
        'assign_trophy_badge', 'assign_verified_badge', 'clear_badge',
        'delete_selected_listings', 'soft_delete_to_trash'
    ]

    def save_model(self, request, obj, form, change):
        # Auto-activate when added directly by admin if status is not explicitly set
        if not change and (not obj.status or obj.status == 'pending'):
            obj.status = 'active'
        super().save_model(request, obj, form, change)

    fieldsets = (
        ('🛡️ Moderation & Verification (Listing Moderation Portal)', {
            'classes': ('extrapretty',),
            'fields': (
                ('status', 'badge_type'),
                ('is_verified', 'is_featured'),
                'deed_reference',
                'moderator_notes',
            )
        }),
        ('📌 Core Listing Information', {
            'fields': (
                'title',
                'slug',
                ('property_category', 'property_type'),
                ('category', 'price', 'currency'),
            )
        }),
        ('📍 Location Details', {
            'fields': (
                'address',
                ('city', 'country'),
                ('latitude', 'longitude'),
            )
        }),
        ('📐 Specifications & Fees', {
            'fields': (
                ('bedrooms', 'bathrooms', 'area_sqft'),
                ('parking_spaces', 'year_built', 'furnishing'),
                ('hoa_monthly', 'property_tax_annual'),
                'amenities',
                'description',
            )
        }),
        ('🖼️ Primary Media & Virtual Tours', {
            'fields': (
                ('image', 'image_url'),
                'gallery_images',
                ('video_url', 'virtual_tour_url'),
            )
        }),
        ('👤 Submitter / Owner / Listing Agent', {
            'fields': (
                ('owner_name', 'owner_email', 'owner_phone'),
            )
        }),
        ('⏱️ Timestamps', {
            'classes': ('collapse',),
            'fields': (
                ('created_at', 'updated_at'),
            )
        }),
    )

    @admin.display(description="Photo")
    def thumbnail_preview(self, obj):
        url = obj.image.url if obj.image else (obj.image_url or (obj.gallery_images[0] if obj.gallery_images else ''))
        if url:
            return format_html(
                '<img src="{}" style="width:48px; height:36px; object-fit:cover; border-radius:6px; border:1px solid rgba(255,255,255,0.15);" title="{}" />',
                url, obj.title
            )
        return format_html('<span style="color:#64748b; font-size:10px;">{}</span>', 'No Photo')

    @admin.display(description="Specs")
    def specs_summary(self, obj):
        sqft_str = f"{obj.area_sqft:,} sqft" if obj.area_sqft else ""
        return format_html(
            '<span style="font-size:11px; white-space:nowrap;"><strong>{}</strong> Bed • <strong>{}</strong> Bath<br/><span style="color:#94a3b8;">{}</span></span>',
            obj.bedrooms, obj.bathrooms, sqft_str
        )

    @admin.display(description="Price")
    def formatted_price(self, obj):
        return f"${obj.price:,.0f} {obj.currency}"

    @admin.display(description="Type")
    def category_badge(self, obj):
        colors = {
            'buy': '#0284c7',
            'rent': '#16a34a',
            'lease': '#9333ea',
        }
        color = colors.get(obj.category, '#64748b')
        return format_html(
            '<span style="background:{}; color:#fff; padding:3px 8px; border-radius:4px; font-weight:600; font-size:11px;">{}</span>',
            color, obj.get_category_display().upper()
        )

    @admin.action(description="✓ Approve selected listings (Set Active & Live)")
    def approve_listings(self, request, queryset):
        count = queryset.update(status='active')
        self.message_user(request, f"{count} listing(s) have been APPROVED and are now live in the marketplace.")

    @admin.action(description="✕ Reject selected listings")
    def reject_listings(self, request, queryset):
        count = queryset.update(status='rejected')
        self.message_user(request, f"{count} listing(s) marked as REJECTED.")

    @admin.action(description="★ Assign 'EXCLUSIVE TROPHY' Badge")
    def assign_trophy_badge(self, request, queryset):
        count = queryset.update(badge_type='trophy', is_featured=True, is_verified=True, status='active')
        self.message_user(request, f"{count} listing(s) designated as ★ EXCLUSIVE TROPHY.")

    @admin.action(description="✓ Assign 'VERIFIED PROPERTY' Badge")
    def assign_verified_badge(self, request, queryset):
        count = queryset.update(badge_type='verified', is_verified=True)
        self.message_user(request, f"{count} listing(s) marked with ✓ VERIFIED PROPERTY badge.")

    @admin.action(description="Clear Badges (Standard)")
    def clear_badge(self, request, queryset):
        count = queryset.update(badge_type='none')
        self.message_user(request, f"{count} listing(s) reverted to standard.")

    @admin.display(description="Quick Actions")
    def admin_actions(self, obj):
        change_url = reverse('admin:listings_property_change', args=[obj.pk])
        delete_url = reverse('admin:listings_property_delete', args=[obj.pk])
        return format_html(
            '<div style="display:inline-flex; gap:6px; align-items:center; white-space:nowrap;">'
            '<a href="{}" class="button" style="background:#0284c7; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Edit listing">✏️ Edit</a>'
            '<a href="{}" class="button" style="background:#dc2626; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Delete this listing permanently">🗑️ Delete</a>'
            '</div>',
            change_url, delete_url
        )




    @admin.action(description="🗑️ Delete selected properties permanently")
    def delete_selected_listings(self, request, queryset):
        count = queryset.count()
        for p in queryset:
            try:
                p.images.all().delete()
            except Exception:
                pass
        queryset.delete()
        self.message_user(request, f"{count} property listing(s) have been deleted permanently from the database.")

    @admin.action(description="🗄️ Move selected properties to Trash (Set Status: Rejected)")
    def soft_delete_to_trash(self, request, queryset):
        count = queryset.update(status='rejected')
        self.message_user(request, f"{count} property listing(s) moved to Trash (marked as Rejected).")


@admin.register(PropertyInquiry)
class PropertyInquiryAdmin(admin.ModelAdmin):
    list_display = (
        'id', 'customer_name', 'customer_phone', 'customer_email',
        'property_title', 'formatted_price', 'tour_type_badge',
        'preferred_date', 'assigned_agent', 'status', 'created_at', 'admin_actions'
    )
    list_filter = ('status', 'tour_type', 'preferred_date', 'created_at')
    search_fields = ('customer_name', 'customer_email', 'customer_phone', 'property_title', 'assigned_agent', 'message')
    list_editable = ('status', 'assigned_agent')
    readonly_fields = ('created_at', 'updated_at')
    actions = ['confirm_showing', 'mark_as_completed', 'mark_as_contacted', 'cancel_showing', 'delete_selected_inquiries']

    @admin.display(description="Quick Actions")
    def admin_actions(self, obj):
        change_url = reverse('admin:listings_propertyinquiry_change', args=[obj.pk])
        delete_url = reverse('admin:listings_propertyinquiry_delete', args=[obj.pk])
        return format_html(
            '<div style="display:inline-flex; gap:6px; align-items:center; white-space:nowrap;">'
            '<a href="{}" class="button" style="background:#0284c7; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Edit inquiry">✏️ Edit</a>'
            '<a href="{}" class="button" style="background:#dc2626; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Delete inquiry">🗑️ Delete</a>'
            '</div>',
            change_url, delete_url
        )




    fieldsets = (
        ('👤 Customer Details', {
            'fields': (
                ('customer_name', 'customer_email', 'customer_phone'),
            )
        }),
        ('🏢 Selected Property Details', {
            'fields': (
                'property',
                'property_title',
                ('property_price', 'property_location'),
            )
        }),
        ('📅 Tour & Showing Details (Admin Appointments Portal)', {
            'fields': (
                'tour_type',
                ('preferred_date', 'preferred_time'),
                'message',
            )
        }),
        ('⚙️ Dispatch & Agent Assignment', {
            'fields': (
                ('assigned_agent', 'status'),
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

    @admin.display(description="Property Price")
    def formatted_price(self, obj):
        if obj.property_price:
            return f"${obj.property_price:,.0f}"
        return "-"

    @admin.display(description="Tour Mode")
    def tour_type_badge(self, obj):
        colors = {
            'in_person': '#10b981',
            'video': '#38bdf8',
            'general': '#a855f7',
        }
        color = colors.get(obj.tour_type, '#64748b')
        label = obj.get_tour_type_display() if hasattr(obj, 'get_tour_type_display') else (obj.tour_type or 'Showing')
        return format_html(
            '<span style="background:{}; color:#fff; padding:3px 8px; border-radius:4px; font-weight:700; font-size:11px;">{}</span>',
            color, label.upper()
        )

    @admin.action(description="✓ Confirm Showing (Send Client Confirmation)")
    def confirm_showing(self, request, queryset):
        count = queryset.update(status='confirmed')
        self.message_user(request, f"{count} showing appointment(s) CONFIRMED.")

    @admin.action(description="✓ Mark as Completed")
    def mark_as_completed(self, request, queryset):
        count = queryset.update(status='completed')
        self.message_user(request, f"{count} appointment(s) marked as Completed.")

    @admin.action(description="Mark as Contacted (Client Called/Emailed)")
    def mark_as_contacted(self, request, queryset):
        count = queryset.update(status='contacted')
        self.message_user(request, f"{count} inquiries marked as Contacted.")

    @admin.action(description="✕ Cancel Showing Appointment")
    def cancel_showing(self, request, queryset):
        count = queryset.update(status='cancelled')
        self.message_user(request, f"{count} appointment(s) CANCELLED.")

    @admin.action(description="🗑️ Delete selected inquiries permanently")
    def delete_selected_inquiries(self, request, queryset):
        count = queryset.count()
        queryset.delete()
        self.message_user(request, f"{count} tour inquiry/inquiries deleted permanently.")


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = (
        'user_link',
        'role_badge',
        'email_verification_status',
        'account_status',
        'user_management_actions',
        'phone',
        'company_name',
        'created_at',
        'admin_actions'
    )
    list_filter = ('role', 'is_email_verified', 'user__is_active', 'user__is_staff', 'user__is_superuser', 'created_at')
    search_fields = ('user__username', 'user__first_name', 'user__last_name', 'user__email', 'phone', 'company_name')
    actions = [
        'bulk_make_super_admin',
        'bulk_make_normal_user',
        'bulk_block_users',
        'bulk_unblock_users',
        'delete_selected_profiles'
    ]

    @admin.display(description="User Account")
    def user_link(self, obj):
        user_url = reverse('admin:auth_user_change', args=[obj.user.pk])
        name = f"{obj.user.first_name} {obj.user.last_name}".strip()
        name_str = f" ({name})" if name else ""
        return mark_safe(
            f'<strong><a href="{user_url}" style="color:var(--fp-gold, #d4af37); text-decoration:none;" title="View User Account">{obj.user.username}</a></strong>{name_str}<br/><small style="color:#94a3b8;">{obj.user.email or "No email"}</small>'
        )

    @admin.display(description="System Role")
    def role_badge(self, obj):
        if obj.role == 'admin' or obj.user.is_superuser:
            return mark_safe(
                '<span class="badge" style="background:linear-gradient(135deg, #d97706, #b45309); color:#fff; padding:4px 9px; border-radius:4px; font-weight:800; font-size:11px; letter-spacing:0.4px;">'
                '👑 Super Admin</span>'
            )
        elif obj.role == 'moderator' or obj.user.is_staff:
            return mark_safe(
                '<span class="badge" style="background:#0284c7; color:#fff; padding:4px 9px; border-radius:4px; font-weight:700; font-size:11px;">'
                '🛡️ Moderator</span>'
            )
        elif obj.role == 'agent':
            return mark_safe(
                '<span class="badge" style="background:#059669; color:#fff; padding:4px 9px; border-radius:4px; font-weight:700; font-size:11px;">'
                '🏢 Specialist</span>'
            )
        else:
            return mark_safe(
                '<span class="badge" style="background:#475569; color:#f8fafc; padding:4px 9px; border-radius:4px; font-weight:600; font-size:11px;">'
                '👤 Normal User (Buyer)</span>'
            )

    @admin.display(description="Gmail Verified")
    def email_verification_status(self, obj):
        if obj.is_email_verified:
            return mark_safe('<span class="badge" style="background:rgba(16,185,129,0.2); color:#10b981; border:1px solid rgba(16,185,129,0.4); padding:3px 8px; border-radius:12px; font-weight:700; font-size:11px;">✓ Verified</span>')
        return mark_safe('<span class="badge" style="background:rgba(239,68,68,0.2); color:#ef4444; border:1px solid rgba(239,68,68,0.4); padding:3px 8px; border-radius:12px; font-weight:700; font-size:11px;">⏳ Pending OTP</span>')

    @admin.display(description="Account Status")
    def account_status(self, obj):
        if obj.user.is_active:
            return mark_safe(
                '<span class="badge" style="background:#065f46; color:#a7f3d0; border:1px solid #059669; padding:4px 9px; border-radius:4px; font-weight:700; font-size:11px;">'
                '✅ Active</span>'
            )
        else:
            return mark_safe(
                '<span class="badge" style="background:#7f1d1d; color:#fecaca; border:1px solid #dc2626; padding:4px 9px; border-radius:4px; font-weight:800; font-size:11px;">'
                '🚫 BLOCKED</span>'
            )

    @admin.display(description="Role & Access Controls")
    def user_management_actions(self, obj):
        make_admin_url = reverse('admin:listings_userprofile_make_admin', args=[obj.pk])
        make_normal_url = reverse('admin:listings_userprofile_make_normal', args=[obj.pk])
        toggle_block_url = reverse('admin:listings_userprofile_toggle_block', args=[obj.pk])

        is_admin = (obj.role == 'admin' or obj.user.is_superuser)

        if is_admin:
            role_btn = (
                f'<a href="{make_normal_url}" class="button" style="background:#475569; color:#fff !important; padding:4px 9px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700; display:inline-flex; align-items:center; gap:4px;" '
                f'title="Demote Admin to Normal User" onclick="return confirm(\'Demote user &quot;{obj.user.username}&quot; to Normal User (Buyer)?\');">👤 Make Normal</a>'
            )
        else:
            role_btn = (
                f'<a href="{make_admin_url}" class="button" style="background:#d97706; color:#fff !important; padding:4px 9px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700; display:inline-flex; align-items:center; gap:4px; box-shadow:0 1px 3px rgba(217, 119, 6, 0.3);" '
                f'title="Promote to Super Admin" onclick="return confirm(\'Promote user &quot;{obj.user.username}&quot; to Super Admin?\');">👑 Make Admin</a>'
            )

        if obj.user.is_active:
            block_btn = (
                f'<a href="{toggle_block_url}" class="button" style="background:#b91c1c; color:#fff !important; padding:4px 9px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700; display:inline-flex; align-items:center; gap:4px;" '
                f'title="Block user from logging in" onclick="return confirm(\'Are you sure you want to BLOCK &quot;{obj.user.username}&quot;? They will NOT be able to log in.\');">🚫 Block</a>'
            )
        else:
            block_btn = (
                f'<a href="{toggle_block_url}" class="button" style="background:#059669; color:#fff !important; padding:4px 9px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700; display:inline-flex; align-items:center; gap:4px;" '
                f'title="Unblock user and restore access" onclick="return confirm(\'Unblock and reactivate &quot;{obj.user.username}&quot;?\');">✅ Unblock</a>'
            )

        return mark_safe(f'<div style="display:inline-flex; gap:6px; align-items:center; white-space:nowrap;">{role_btn} {block_btn}</div>')

    @admin.display(description="Quick Actions")
    def admin_actions(self, obj):
        change_url = reverse('admin:listings_userprofile_change', args=[obj.pk])
        delete_url = reverse('admin:listings_userprofile_delete', args=[obj.pk])
        return format_html(
            '<div style="display:inline-flex; gap:6px; align-items:center; white-space:nowrap;">'
            '<a href="{}" class="button" style="background:#0284c7; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Edit profile">✏️ Edit</a>'
            '<a href="{}" class="button" style="background:#dc2626; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Delete profile">🗑️ Delete</a>'
            '</div>',
            change_url, delete_url
        )




    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path('<int:profile_id>/make-admin/', self.admin_site.admin_view(self.process_make_admin), name='listings_userprofile_make_admin'),
            path('<int:profile_id>/make-normal/', self.admin_site.admin_view(self.process_make_normal), name='listings_userprofile_make_normal'),
            path('<int:profile_id>/toggle-block/', self.admin_site.admin_view(self.process_toggle_block), name='listings_userprofile_toggle_block'),
        ]
        return custom_urls + urls

    def process_make_admin(self, request, profile_id):
        profile = get_object_or_404(UserProfile, pk=profile_id)
        user = profile.user
        user.is_staff = True
        user.is_superuser = True
        user.is_active = True
        user.save()
        profile.role = 'admin'
        profile.save()
        messages.success(request, f"👑 Success: User '{user.username}' has been PROMOTED to Super Admin.")
        return HttpResponseRedirect(reverse('admin:listings_userprofile_changelist'))

    def process_make_normal(self, request, profile_id):
        profile = get_object_or_404(UserProfile, pk=profile_id)
        user = profile.user
        if user.id == request.user.id:
            messages.error(request, "⚠️ Action Denied: You cannot demote your own active account from Super Admin.")
        else:
            user.is_staff = False
            user.is_superuser = False
            user.save()
            profile.role = 'buyer'
            profile.save()
            messages.success(request, f"👤 Success: User '{user.username}' has been DEMOTED to Normal User (Buyer).")
        return HttpResponseRedirect(reverse('admin:listings_userprofile_changelist'))

    def process_toggle_block(self, request, profile_id):
        profile = get_object_or_404(UserProfile, pk=profile_id)
        user = profile.user
        if user.id == request.user.id:
            messages.error(request, "⚠️ Action Denied: You cannot block your own active administrator account.")
        else:
            if user.is_active:
                user.is_active = False
                user.save()
                messages.warning(request, f"🚫 User '{user.username}' has been BLOCKED. They can no longer log in.")
            else:
                user.is_active = True
                user.save()
                messages.success(request, f"✅ User '{user.username}' has been UNBLOCKED and activated successfully.")
        return HttpResponseRedirect(reverse('admin:listings_userprofile_changelist'))

    @admin.action(description="👑 Promote selected users to Super Admin")
    def bulk_make_super_admin(self, request, queryset):
        count = 0
        for p in queryset:
            u = p.user
            u.is_staff = True
            u.is_superuser = True
            u.is_active = True
            u.save()
            p.role = 'admin'
            p.save()
            count += 1
        self.message_user(request, f"{count} user(s) promoted to Super Admin.")

    @admin.action(description="👤 Demote selected users to Normal User (Buyer)")
    def bulk_make_normal_user(self, request, queryset):
        safe_queryset = queryset.exclude(user__pk=request.user.pk)
        count = 0
        for p in safe_queryset:
            u = p.user
            u.is_staff = False
            u.is_superuser = False
            u.save()
            p.role = 'buyer'
            p.save()
            count += 1
        self.message_user(request, f"{count} user(s) demoted to Normal User (Buyer).")

    @admin.action(description="🚫 Block selected users (Disable Login)")
    def bulk_block_users(self, request, queryset):
        safe_queryset = queryset.exclude(user__pk=request.user.pk)
        count = 0
        for p in safe_queryset:
            p.user.is_active = False
            p.user.save()
            count += 1
        self.message_user(request, f"{count} user(s) BLOCKED from logging in.")

    @admin.action(description="✅ Unblock selected users (Restore Login)")
    def bulk_unblock_users(self, request, queryset):
        count = 0
        for p in queryset:
            p.user.is_active = True
            p.user.save()
            count += 1
        self.message_user(request, f"{count} user(s) UNBLOCKED and activated.")

    @admin.action(description="🗑️ Delete selected profiles permanently")
    def delete_selected_profiles(self, request, queryset):
        count = queryset.count()
        queryset.delete()
        self.message_user(request, f"{count} user profile(s) deleted permanently.")


@admin.register(SavedSearch)
class SavedSearchAdmin(admin.ModelAdmin):
    list_display = ('name', 'user_email', 'alert_frequency', 'created_at', 'admin_actions')
    list_filter = ('alert_frequency', 'created_at')
    search_fields = ('name', 'user_email')
    actions = ['delete_selected_searches']

    @admin.display(description="Quick Actions")
    def admin_actions(self, obj):
        change_url = reverse('admin:listings_savedsearch_change', args=[obj.pk])
        delete_url = reverse('admin:listings_savedsearch_delete', args=[obj.pk])
        return format_html(
            '<div style="display:inline-flex; gap:6px; align-items:center; white-space:nowrap;">'
            '<a href="{}" class="button" style="background:#0284c7; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Edit alert">✏️ Edit</a>'
            '<a href="{}" class="button" style="background:#dc2626; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Delete alert">🗑️ Delete</a>'
            '</div>',
            change_url, delete_url
        )




    @admin.action(description="🗑️ Delete selected search alerts permanently")
    def delete_selected_searches(self, request, queryset):
        count = queryset.count()
        queryset.delete()
        self.message_user(request, f"{count} saved search alert(s) deleted permanently.")


# Customize Django Default Auth User & Group to include Quick Actions (Edit & Delete)
from django.contrib.auth.models import User, Group
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin, GroupAdmin as BaseGroupAdmin

try:
    admin.site.unregister(User)
except admin.sites.NotRegistered:
    pass

@admin.register(User)
class CustomUserAdmin(BaseUserAdmin):
    list_display = (
        'username',
        'email',
        'full_name',
        'role_badge',
        'status_badge',
        'user_management_actions',
        'admin_actions'
    )
    list_filter = ('is_active', 'is_staff', 'is_superuser', 'profile__role', 'date_joined')
    search_fields = ('username', 'email', 'first_name', 'last_name', 'profile__phone', 'profile__company_name')
    actions = [
        'bulk_make_super_admin',
        'bulk_make_normal_user',
        'bulk_block_users',
        'bulk_unblock_users',
    ]

    @admin.display(description="Full Name")
    def full_name(self, obj):
        name = f"{obj.first_name} {obj.last_name}".strip()
        return name or "—"

    @admin.display(description="System Role")
    def role_badge(self, obj):
        profile = getattr(obj, 'profile', None)
        role = profile.role if profile else ('admin' if obj.is_superuser else ('moderator' if obj.is_staff else 'buyer'))

        if obj.is_superuser or role == 'admin':
            return mark_safe(
                '<span class="badge" style="background:linear-gradient(135deg, #d97706, #b45309); color:#fff; padding:4px 9px; border-radius:4px; font-weight:800; font-size:11px; letter-spacing:0.4px;">'
                '👑 Super Admin</span>'
            )
        elif obj.is_staff or role == 'moderator':
            return mark_safe(
                '<span class="badge" style="background:#0284c7; color:#fff; padding:4px 9px; border-radius:4px; font-weight:700; font-size:11px;">'
                '🛡️ Moderator</span>'
            )
        elif role == 'agent':
            return mark_safe(
                '<span class="badge" style="background:#059669; color:#fff; padding:4px 9px; border-radius:4px; font-weight:700; font-size:11px;">'
                '🏢 Specialist</span>'
            )
        else:
            return mark_safe(
                '<span class="badge" style="background:#475569; color:#f8fafc; padding:4px 9px; border-radius:4px; font-weight:600; font-size:11px;">'
                '👤 Normal User (Buyer)</span>'
            )

    @admin.display(description="Gmail Verified")
    def email_verification_status(self, obj):
        if obj.is_email_verified:
            return mark_safe('<span class="badge" style="background:rgba(16,185,129,0.2); color:#10b981; border:1px solid rgba(16,185,129,0.4); padding:3px 8px; border-radius:12px; font-weight:700; font-size:11px;">✓ Verified</span>')
        return mark_safe('<span class="badge" style="background:rgba(239,68,68,0.2); color:#ef4444; border:1px solid rgba(239,68,68,0.4); padding:3px 8px; border-radius:12px; font-weight:700; font-size:11px;">⏳ Pending OTP</span>')

    @admin.display(description="Account Status")
    def status_badge(self, obj):
        if obj.is_active:
            return mark_safe(
                '<span class="badge" style="background:#065f46; color:#a7f3d0; border:1px solid #059669; padding:4px 9px; border-radius:4px; font-weight:700; font-size:11px;">'
                '✅ Active</span>'
            )
        else:
            return mark_safe(
                '<span class="badge" style="background:#7f1d1d; color:#fecaca; border:1px solid #dc2626; padding:4px 9px; border-radius:4px; font-weight:800; font-size:11px;">'
                '🚫 BLOCKED</span>'
            )

    @admin.display(description="Role & Access Controls")
    def user_management_actions(self, obj):
        make_admin_url = reverse('admin:auth_user_make_admin', args=[obj.pk])
        make_normal_url = reverse('admin:auth_user_make_normal', args=[obj.pk])
        toggle_block_url = reverse('admin:auth_user_toggle_block', args=[obj.pk])

        is_admin_user = obj.is_superuser or (hasattr(obj, 'profile') and obj.profile.role == 'admin')

        if is_admin_user:
            role_btn = (
                f'<a href="{make_normal_url}" class="button" style="background:#475569; color:#fff !important; padding:4px 9px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700; display:inline-flex; align-items:center; gap:4px;" '
                f'title="Demote to Normal User (Buyer)" onclick="return confirm(\'Demote user &quot;{obj.username}&quot; to Normal User (Buyer)?\');">👤 Make Normal</a>'
            )
        else:
            role_btn = (
                f'<a href="{make_admin_url}" class="button" style="background:#d97706; color:#fff !important; padding:4px 9px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700; display:inline-flex; align-items:center; gap:4px; box-shadow:0 1px 3px rgba(217, 119, 6, 0.3);" '
                f'title="Promote to Super Admin" onclick="return confirm(\'Promote user &quot;{obj.username}&quot; to Super Admin?\');">👑 Make Admin</a>'
            )

        if obj.is_active:
            block_btn = (
                f'<a href="{toggle_block_url}" class="button" style="background:#b91c1c; color:#fff !important; padding:4px 9px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700; display:inline-flex; align-items:center; gap:4px;" '
                f'title="Block user from logging in" onclick="return confirm(\'Are you sure you want to BLOCK user &quot;{obj.username}&quot;? They will NOT be able to log in.\');">🚫 Block</a>'
            )
        else:
            block_btn = (
                f'<a href="{toggle_block_url}" class="button" style="background:#059669; color:#fff !important; padding:4px 9px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700; display:inline-flex; align-items:center; gap:4px;" '
                f'title="Unblock user and restore access" onclick="return confirm(\'Unblock and reactivate user &quot;{obj.username}&quot;?\');">✅ Unblock</a>'
            )

        return mark_safe(f'<div style="display:inline-flex; gap:6px; align-items:center; white-space:nowrap;">{role_btn} {block_btn}</div>')

    @admin.display(description="Quick Actions")
    def admin_actions(self, obj):
        change_url = reverse('admin:auth_user_change', args=[obj.pk])
        delete_url = reverse('admin:auth_user_delete', args=[obj.pk])
        return format_html(
            '<div style="display:inline-flex; gap:6px; align-items:center; white-space:nowrap;">'
            '<a href="{}" class="button" style="background:#0284c7; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Edit user">✏️ Edit</a>'
            '<a href="{}" class="button" style="background:#dc2626; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Delete user">🗑️ Delete</a>'
            '</div>',
            change_url, delete_url
        )




    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path('<int:user_id>/make-admin/', self.admin_site.admin_view(self.process_make_admin), name='auth_user_make_admin'),
            path('<int:user_id>/make-normal/', self.admin_site.admin_view(self.process_make_normal), name='auth_user_make_normal'),
            path('<int:user_id>/toggle-block/', self.admin_site.admin_view(self.process_toggle_block), name='auth_user_toggle_block'),
        ]
        return custom_urls + urls

    def process_make_admin(self, request, user_id):
        target_user = get_object_or_404(User, pk=user_id)
        target_user.is_staff = True
        target_user.is_superuser = True
        target_user.is_active = True
        target_user.save()

        profile, _ = UserProfile.objects.get_or_create(user=target_user)
        profile.role = 'admin'
        profile.save()

        messages.success(request, f"👑 Success: User '{target_user.username}' has been PROMOTED to Super Admin.")
        return HttpResponseRedirect(reverse('admin:auth_user_changelist'))

    def process_make_normal(self, request, user_id):
        target_user = get_object_or_404(User, pk=user_id)
        if target_user.id == request.user.id:
            messages.error(request, "⚠️ Action Denied: You cannot demote your own active account from Super Admin.")
        else:
            target_user.is_staff = False
            target_user.is_superuser = False
            target_user.save()

            profile, _ = UserProfile.objects.get_or_create(user=target_user)
            profile.role = 'buyer'
            profile.save()

            messages.success(request, f"👤 Success: User '{target_user.username}' has been DEMOTED to Normal User (Buyer).")
        return HttpResponseRedirect(reverse('admin:auth_user_changelist'))

    def process_toggle_block(self, request, user_id):
        target_user = get_object_or_404(User, pk=user_id)
        if target_user.id == request.user.id:
            messages.error(request, "⚠️ Action Denied: You cannot block your own active administrator account.")
        else:
            if target_user.is_active:
                target_user.is_active = False
                target_user.save()
                messages.warning(request, f"🚫 User '{target_user.username}' has been BLOCKED. They can no longer log in or access the platform.")
            else:
                target_user.is_active = True
                target_user.save()
                messages.success(request, f"✅ User '{target_user.username}' has been UNBLOCKED and activated successfully.")
        return HttpResponseRedirect(reverse('admin:auth_user_changelist'))

    @admin.action(description="👑 Promote selected users to Super Admin")
    def bulk_make_super_admin(self, request, queryset):
        count = 0
        for u in queryset:
            u.is_staff = True
            u.is_superuser = True
            u.is_active = True
            u.save()
            profile, _ = UserProfile.objects.get_or_create(user=u)
            profile.role = 'admin'
            profile.save()
            count += 1
        self.message_user(request, f"{count} user(s) promoted to Super Admin.")

    @admin.action(description="👤 Demote selected users to Normal User (Buyer)")
    def bulk_make_normal_user(self, request, queryset):
        safe_queryset = queryset.exclude(pk=request.user.pk)
        count = 0
        for u in safe_queryset:
            u.is_staff = False
            u.is_superuser = False
            u.save()
            profile, _ = UserProfile.objects.get_or_create(user=u)
            profile.role = 'buyer'
            profile.save()
            count += 1
        self.message_user(request, f"{count} user(s) demoted to Normal User (Buyer).")

    @admin.action(description="🚫 Block selected users (Disable Login)")
    def bulk_block_users(self, request, queryset):
        safe_queryset = queryset.exclude(pk=request.user.pk)
        count = safe_queryset.update(is_active=False)
        self.message_user(request, f"{count} user(s) BLOCKED from logging in.")

    @admin.action(description="✅ Unblock selected users (Restore Login)")
    def bulk_unblock_users(self, request, queryset):
        count = queryset.update(is_active=True)
        self.message_user(request, f"{count} user(s) UNBLOCKED and activated.")


try:
    admin.site.unregister(Group)
except admin.sites.NotRegistered:
    pass

@admin.register(Group)
class CustomGroupAdmin(BaseGroupAdmin):
    list_display = ('name', 'admin_actions')

    @admin.display(description="Quick Actions")
    def admin_actions(self, obj):
        change_url = reverse('admin:auth_group_change', args=[obj.pk])
        delete_url = reverse('admin:auth_group_delete', args=[obj.pk])
        return format_html(
            '<div style="display:inline-flex; gap:6px; align-items:center; white-space:nowrap;">'
            '<a href="{}" class="button" style="background:#0284c7; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Edit group">✏️ Edit</a>'
            '<a href="{}" class="button" style="background:#dc2626; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Delete group">🗑️ Delete</a>'
            '</div>',
            change_url, delete_url
        )


@admin.register(EmailOTP)
class EmailOTPAdmin(admin.ModelAdmin):
    list_display = ('email', 'user_account', 'status_badge', 'attempts_count', 'created_at', 'expires_at')
    list_filter = ('is_used', 'created_at')
    search_fields = ('email', 'user__username')
    readonly_fields = ('otp_hash', 'created_at')

    @admin.display(description="User Account")
    def user_account(self, obj):
        if not obj.user:
            return mark_safe('<span style="color:#94a3b8;">Pending Registration</span>')
        user_url = reverse('admin:auth_user_change', args=[obj.user.pk])
        return mark_safe(f'<a href="{user_url}">{obj.user.username}</a>')

    @admin.display(description="Status")
    def status_badge(self, obj):
        if obj.is_used:
            return mark_safe('<span style="background:rgba(16,185,129,0.15); color:#10b981; padding:2px 8px; border-radius:10px; font-weight:700; font-size:11px;">✓ Verified (Used)</span>')
        if obj.is_expired():
            return mark_safe('<span style="background:rgba(148,163,184,0.2); color:#94a3b8; padding:2px 8px; border-radius:10px; font-weight:700; font-size:11px;">Expired</span>')
        return mark_safe('<span style="background:rgba(217,119,6,0.2); color:#d97706; padding:2px 8px; border-radius:10px; font-weight:700; font-size:11px;">Active (Pending)</span>')

    @admin.display(description="Attempts")
    def attempts_count(self, obj):
        return f"{obj.attempts} / {obj.max_attempts}"


@admin.register(PasswordResetToken)
class PasswordResetTokenAdmin(admin.ModelAdmin):
    list_display = ('user', 'status_badge', 'created_at', 'expires_at')
    list_filter = ('is_used', 'created_at')
    search_fields = ('user__username', 'user__email')
    readonly_fields = ('token_hash', 'created_at')

    @admin.display(description="Status")
    def status_badge(self, obj):
        if obj.is_used:
            return mark_safe('<span style="background:rgba(16,185,129,0.15); color:#10b981; padding:2px 8px; border-radius:10px; font-weight:700; font-size:11px;">✓ Used</span>')
        if obj.is_expired():
            return mark_safe('<span style="background:rgba(148,163,184,0.2); color:#94a3b8; padding:2px 8px; border-radius:10px; font-weight:700; font-size:11px;">Expired</span>')
        return mark_safe('<span style="background:rgba(217,119,6,0.2); color:#d97706; padding:2px 8px; border-radius:10px; font-weight:700; font-size:11px;">Active</span>')

