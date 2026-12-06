from django.contrib import admin
from django.utils.html import format_html
from django.utils.safestring import mark_safe
from django.urls import reverse
from django.http import HttpResponseRedirect
from .models import WhatsAppCustomer, WhatsAppMessage
from .cloud_api import send_text_message


class WhatsAppMessageInline(admin.TabularInline):
    model = WhatsAppMessage
    extra = 0
    can_delete = False
    readonly_fields = ('created_at', 'direction_badge', 'sender_type', 'body', 'status')
    fields = ('created_at', 'direction_badge', 'sender_type', 'body', 'status')
    ordering = ('created_at',)

    @admin.display(description="Direction")
    def direction_badge(self, obj):
        if obj.direction == 'inbound':
            return mark_safe('<span style="background:rgba(2,132,199,0.15); color:#0284c7; padding:3px 8px; border-radius:6px; font-weight:700; font-size:11px;">← Inbound</span>')
        return mark_safe('<span style="background:rgba(16,185,129,0.15); color:#10b981; padding:3px 8px; border-radius:6px; font-weight:700; font-size:11px;">→ Outbound</span>')

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(WhatsAppCustomer)
class WhatsAppCustomerAdmin(admin.ModelAdmin):
    list_display = ('phone_number', 'profile_name', 'status_badge', 'service_requests_badge', 'assigned_agent', 'last_interaction_at', 'admin_actions')
    list_filter = ('status', 'assigned_agent', 'created_at')
    search_fields = ('phone_number', 'profile_name', 'email', 'notes')
    readonly_fields = ('phone_number', 'wa_id', 'created_at', 'updated_at', 'last_interaction_at', 'conversation_history_view', 'linked_service_requests_view')
    actions = ['mark_as_resolved', 'handover_to_human', 'activate_ai_bot', 'assign_to_me']
    inlines = [WhatsAppMessageInline]

    fieldsets = (
        ("Client Identification", {
            "fields": (
                ("phone_number", "wa_id"),
                ("profile_name", "email"),
            )
        }),
        ("Support Desk & Handover", {
            "fields": (
                ("status", "assigned_agent"),
                "notes"
            )
        }),
        ("Direct WhatsApp Reply to Customer", {
            "description": "Send an immediate reply directly to this customer's WhatsApp phone number through Meta WhatsApp Cloud API.",
            "fields": ("admin_reply_field",)
        }),
        ("Linked Service Requests (Django Database)", {
            "fields": ("linked_service_requests_view",)
        }),
        ("WhatsApp Conversation History", {
            "fields": ("conversation_history_view",)
        }),
        ("System Timestamps", {
            "classes": ("collapse",),
            "fields": ("created_at", "updated_at", "last_interaction_at")
        }),
    )

    @admin.display(description="Status")
    def status_badge(self, obj):
        colors = {
            'bot_active': ('rgba(16,185,129,0.15)', '#10b981', '🤖 AI Bot Active'),
            'needs_human': ('rgba(239,68,68,0.18)', '#dc2626', '⚠️ Needs Human Handover'),
            'human_agent': ('rgba(2,132,199,0.15)', '#0284c7', '👨‍💼 Staff Handled'),
            'resolved': ('rgba(100,116,139,0.15)', '#64748b', '✓ Resolved'),
        }
        bg, color, text = colors.get(obj.status, ('rgba(148,163,184,0.15)', '#94a3b8', obj.status))
        return mark_safe(f'<span style="background:{bg}; color:{color}; padding:4px 10px; border-radius:12px; font-weight:800; font-size:11px; white-space:nowrap;">{text}</span>')

    @admin.display(description="Service Requests")
    def service_requests_badge(self, obj):
        requests = obj.get_recent_requests()
        count = requests.count()
        if count == 0:
            return mark_safe('<span style="color:#94a3b8; font-size:11px;">0 Requests</span>')
        return mark_safe(f'<span style="background:#fef3c7; color:#b45309; padding:2px 8px; border-radius:10px; font-weight:700; font-size:11px;">{count} Service Request(s)</span>')

    @admin.display(description="Quick Actions")
    def admin_actions(self, obj):
        change_url = reverse('admin:whatsapp_bot_whatsappcustomer_change', args=[obj.pk])
        wa_url = f"https://wa.me/{obj.phone_number}"
        return format_html(
            '<div style="display:inline-flex; gap:6px; align-items:center; white-space:nowrap;">'
            '<a href="{}" class="button" style="background:#0284c7; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; font-weight:700; text-decoration:none;">💬 View Thread</a>'
            '<a href="{}" target="_blank" class="button" style="background:#25D366; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; font-weight:700; text-decoration:none;">Open WA ↗</a>'
            '</div>',
            change_url, wa_url
        )

    @admin.display(description="Live Conversation Thread")
    def conversation_history_view(self, obj):
        messages = obj.messages.all().order_by('created_at')
        if not messages.exists():
            return mark_safe('<p style="color:#64748b; font-style:italic;">No messages recorded yet.</p>')

        bubbles = []
        for m in messages:
            is_inbound = (m.direction == 'inbound')
            bg = "#ffffff" if is_inbound else "#dcf8c6"
            align = "flex-start" if is_inbound else "flex-end"
            border = "1px solid #e2e8f0" if is_inbound else "1px solid #bbf7d0"
            sender_label = obj.profile_name or "Customer" if is_inbound else f"FoyedProperty ({m.get_sender_type_display()})"
            time_str = m.created_at.strftime("%b %d, %H:%M")

            bubbles.append(
                f'<div style="display:flex; justify-content:{align}; margin-bottom:10px;">'
                f'<div style="max-width:70%; background:{bg}; border:{border}; padding:10px 14px; border-radius:12px; box-shadow:0 1px 3px rgba(0,0,0,0.06);">'
                f'<div style="font-size:11px; font-weight:800; color:#64748b; margin-bottom:4px; display:flex; justify-content:space-between; gap:12px;">'
                f'<span>{sender_label}</span><span>{time_str}</span>'
                f'</div>'
                f'<div style="font-size:13px; color:#0f172a; white-space:pre-wrap; line-height:1.45;">{m.body}</div>'
                f'<div style="font-size:10px; color:#94a3b8; text-align:right; margin-top:4px;">{m.status.title()}</div>'
                f'</div></div>'
            )

        container = (
            f'<div style="background:#efeae2; padding:18px; border-radius:14px; max-height:450px; overflow-y:auto; border:1px solid #cbd5e1;">'
            f'{"".join(bubbles)}'
            f'</div>'
        )
        return mark_safe(container)

    @admin.display(description="Linked Database Service Requests")
    def linked_service_requests_view(self, obj):
        requests = obj.get_recent_requests()
        if not requests.exists():
            return mark_safe('<span style="color:#64748b;">No consultation requests submitted by this phone number yet.</span>')

        rows = []
        for r in requests:
            url = reverse('admin:consultancy_consultationrequest_change', args=[r.pk])
            rows.append(
                f'<tr style="border-bottom:1px solid #e2e8f0;">'
                f'<td style="padding:8px 12px;"><a href="{url}" style="font-weight:700; color:#0284c7;">#CR-{r.id}</a></td>'
                f'<td style="padding:8px 12px; font-weight:600;">{r.service_name or "General"}</td>'
                f'<td style="padding:8px 12px;">{r.get_status_display()}</td>'
                f'<td style="padding:8px 12px;">{r.preferred_date or "N/A"}</td>'
                f'<td style="padding:8px 12px; font-size:11px; color:#64748b;">{r.created_at.strftime("%Y-%m-%d %H:%M")}</td>'
                f'</tr>'
            )

        table = (
            f'<table style="width:100%; border-collapse:collapse; background:#ffffff; border-radius:8px; overflow:hidden; border:1px solid #e2e8f0; font-size:12px;">'
            f'<thead><tr style="background:#f8fafc; text-align:left; border-bottom:2px solid #e2e8f0;">'
            f'<th style="padding:8px 12px;">ID</th><th style="padding:8px 12px;">Service Track</th><th style="padding:8px 12px;">Status</th><th style="padding:8px 12px;">Preferred Date</th><th style="padding:8px 12px;">Created</th>'
            f'</tr></thead><tbody>{"".join(rows)}</tbody></table>'
        )
        return mark_safe(table)

    @admin.display(description="Reply via WhatsApp")
    def admin_reply_field(self, obj):
        return mark_safe(
            f'<div style="background:#f8fafc; border:1px solid #e2e8f0; padding:16px; border-radius:10px; max-width:650px;">'
            f'<p style="margin:0 0 8px; font-size:12px; color:#475569; font-weight:600;">Type a message to dispatch immediately to <strong>+{obj.phone_number}</strong> via Meta WhatsApp Cloud API:</p>'
            f'<textarea id="admin-wa-reply-input" style="width:100%; height:80px; padding:8px 10px; border:1.5px solid #cbd5e1; border-radius:8px; font-size:13px; font-family:sans-serif;" placeholder="Type your reply here..."></textarea>'
            f'<div style="margin-top:10px; display:flex; justify-content:space-between; align-items:center;">'
            f'<button type="button" class="button" style="background:#25D366; color:#ffffff !important; font-weight:800; padding:6px 16px; border-radius:6px; cursor:pointer;" onclick="dispatchAdminWAReply({obj.id})">Send WhatsApp Reply 🚀</button>'
            f'<span id="admin-wa-reply-status" style="font-size:12px; font-weight:700;"></span>'
            f'</div>'
            f'</div>'
            f'<script>'
            f'async function dispatchAdminWAReply(customerId) {{'
            f'  const text = document.getElementById("admin-wa-reply-input").value.trim();'
            f'  const statusEl = document.getElementById("admin-wa-reply-status");'
            f'  if (!text) {{ alert("Please write a message before sending."); return; }}'
            f'  statusEl.style.color = "#0284c7"; statusEl.textContent = "Sending via Cloud API...";'
            f'  try {{'
            f'    const res = await fetch("/api/whatsapp/admin/reply/", {{'
            f'      method: "POST",'
            f'      headers: {{ "Content-Type": "application/json" }},'
            f'      body: JSON.stringify({{ customer_id: customerId, message: text }})'
            f'    }});'
            f'    const data = await res.json();'
            f'    if (res.ok) {{'
            f'      statusEl.style.color = "#10b981"; statusEl.textContent = "✓ Dispatched! Refreshing thread...";'
            f'      setTimeout(() => location.reload(), 1200);'
            f'    }} else {{'
            f'      statusEl.style.color = "#dc2626"; statusEl.textContent = "Error: " + (data.error || "Failed to send");'
            f'    }}'
            f'  }} catch (e) {{'
            f'    statusEl.style.color = "#dc2626"; statusEl.textContent = "Network error: " + e.message;'
            f'  }}'
            f'}}'
            f'</script>'
        )

    # Custom Admin Bulk Actions
    @admin.action(description="✓ Mark selected as Resolved")
    def mark_as_resolved(self, request, queryset):
        count = queryset.update(status='resolved')
        self.message_user(request, f"{count} conversation(s) marked as resolved.")

    @admin.action(description="⚠️ Handover to Human Agent")
    def handover_to_human(self, request, queryset):
        count = queryset.update(status='needs_human')
        self.message_user(request, f"{count} conversation(s) flagged for human support.")

    @admin.action(description="🤖 Re-activate AI Bot")
    def activate_ai_bot(self, request, queryset):
        count = queryset.update(status='bot_active', context_state='idle')
        self.message_user(request, f"{count} conversation(s) switched back to AI bot mode.")

    @admin.action(description="👤 Assign selected to Me")
    def assign_to_me(self, request, queryset):
        count = queryset.update(assigned_agent=request.user, status='human_agent')
        self.message_user(request, f"{count} conversation(s) assigned to {request.user.username}.")


@admin.register(WhatsAppMessage)
class WhatsAppMessageAdmin(admin.ModelAdmin):
    list_display = ('id', 'customer_link', 'direction_badge', 'sender_type', 'body_preview', 'status_badge', 'created_at')
    list_filter = ('direction', 'sender_type', 'status', 'created_at')
    search_fields = ('body', 'customer__phone_number', 'customer__profile_name')
    readonly_fields = ('customer', 'direction', 'message_id', 'message_type', 'body', 'status', 'sender_type', 'raw_payload', 'created_at')

    @admin.display(description="Customer")
    def customer_link(self, obj):
        url = reverse('admin:whatsapp_bot_whatsappcustomer_change', args=[obj.customer.pk])
        name = obj.customer.profile_name or "Client"
        return mark_safe(f'<a href="{url}" style="font-weight:700;">{name} ({obj.customer.phone_number})</a>')

    @admin.display(description="Direction")
    def direction_badge(self, obj):
        if obj.direction == 'inbound':
            return mark_safe('<span style="background:rgba(2,132,199,0.15); color:#0284c7; padding:2px 8px; border-radius:6px; font-weight:700; font-size:11px;">← Inbound</span>')
        return mark_safe('<span style="background:rgba(16,185,129,0.15); color:#10b981; padding:2px 8px; border-radius:6px; font-weight:700; font-size:11px;">→ Outbound</span>')

    @admin.display(description="Status")
    def status_badge(self, obj):
        colors = {
            'received': '#0284c7',
            'sent': '#10b981',
            'delivered': '#059669',
            'read': '#0284c7',
            'failed': '#dc2626',
        }
        c = colors.get(obj.status, '#64748b')
        return mark_safe(f'<span style="font-weight:700; color:{c};">{obj.status.title()}</span>')

    @admin.display(description="Message Body")
    def body_preview(self, obj):
        return obj.body[:80] + ("..." if len(obj.body) > 80 else "")

    def has_add_permission(self, request):
        return False
