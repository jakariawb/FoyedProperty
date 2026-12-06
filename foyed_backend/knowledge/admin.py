from django.contrib import admin
from django.utils.html import format_html
from django.urls import reverse
from .models import Article

@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = (
        'cover_preview', 'title', 'category_badge', 'author_name', 'read_time',
        'status', 'is_featured', 'view_count', 'published_date', 'admin_actions'
    )
    list_filter = ('status', 'category', 'is_featured', 'published_date')
    search_fields = ('title', 'summary', 'content', 'author_name')
    prepopulated_fields = {'slug': ('title',)}
    list_editable = ('status', 'is_featured')
    readonly_fields = ('published_date', 'updated_at')
    actions = ['publish_articles', 'draft_articles', 'feature_articles', 'delete_selected_articles']

    fieldsets = (
        ('📰 Article Content & Metadata (Editorial Publishing Desk)', {
            'fields': (
                'title',
                'slug',
                ('category', 'tags'),
                'summary',
                'content',
            )
        }),
        ('✍️ Author & Reading Time Attribution', {
            'fields': (
                ('author_name', 'author_role'),
                'author_avatar_url',
                'read_time',
            )
        }),
        ('🖼️ Cover & Imagery', {
            'fields': (
                'cover_image_url',
            )
        }),
        ('🚀 Publishing Workflow (CMS)', {
            'fields': (
                ('status', 'is_featured'),
                ('scheduled_at', 'view_count'),
            )
        }),
        ('⏱️ Publishing History', {
            'classes': ('collapse',),
            'fields': (
                ('published_date', 'updated_at'),
            )
        }),
    )

    @admin.display(description="Quick Actions")
    def admin_actions(self, obj):
        change_url = reverse('admin:knowledge_article_change', args=[obj.pk])
        delete_url = reverse('admin:knowledge_article_delete', args=[obj.pk])
        return format_html(
            '<div style="display:inline-flex; gap:6px; align-items:center; white-space:nowrap;">'
            '<a href="{}" class="button" style="background:#0284c7; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Edit article">✏️ Edit</a>'
            '<a href="{}" class="button" style="background:#dc2626; color:#fff !important; padding:4px 8px; border-radius:4px; font-size:11px; text-decoration:none; font-weight:700;" title="Delete article">🗑️ Delete</a>'
            '</div>',
            change_url, delete_url
        )

    @admin.display(description="Cover")
    def cover_preview(self, obj):
        url = obj.cover_image_url or "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=100"
        return format_html(
            '<img src="{}" style="width:48px; height:32px; border-radius:4px; object-fit:cover; border:1px solid rgba(255,255,255,0.15);" />',
            url
        )

    @admin.display(description="Category")
    def category_badge(self, obj):
        return format_html(
            '<span style="background:rgba(56,189,248,0.15); color:#38bdf8; padding:3px 8px; border-radius:4px; font-weight:700; font-size:11px;">{}</span>',
            obj.category.upper()
        )

    @admin.action(description="✓ Publish selected articles (Live in Knowledge Hub)")
    def publish_articles(self, request, queryset):
        count = queryset.update(status='published', is_published=True)
        self.message_user(request, f"{count} article(s) published live.")

    @admin.action(description="Set selected as Draft (Unpublish)")
    def draft_articles(self, request, queryset):
        count = queryset.update(status='draft', is_published=False)
        self.message_user(request, f"{count} article(s) reverted to Draft.")

    @admin.action(description="★ Feature on Knowledge Hub Homepage")
    def feature_articles(self, request, queryset):
        count = queryset.update(is_featured=True)
        self.message_user(request, f"{count} article(s) featured.")

    @admin.action(description="🗑️ Delete selected articles permanently")
    def delete_selected_articles(self, request, queryset):
        count = queryset.count()
        queryset.delete()
        self.message_user(request, f"{count} article(s) deleted permanently.")

    fieldsets = (
        ('📰 Article Content & Metadata (Editorial Publishing Desk)', {
            'fields': (
                'title',
                'slug',
                ('category', 'tags'),
                'summary',
                'content',
            )
        }),
        ('✍️ Author & Reading Time Attribution', {
            'fields': (
                ('author_name', 'author_role'),
                'author_avatar_url',
                'read_time',
            )
        }),
        ('🖼️ Cover & Imagery', {
            'fields': (
                'cover_image_url',
            )
        }),
        ('🚀 Publishing Workflow (CMS)', {
            'fields': (
                ('status', 'is_featured'),
                ('scheduled_at', 'view_count'),
            )
        }),
        ('⏱️ Publishing History', {
            'classes': ('collapse',),
            'fields': (
                ('published_date', 'updated_at'),
            )
        }),
    )

    @admin.display(description="Cover")
    def cover_preview(self, obj):
        url = obj.cover_image_url or "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=100"
        return format_html(
            '<img src="{}" style="width:48px; height:32px; border-radius:4px; object-fit:cover; border:1px solid rgba(255,255,255,0.15);" />',
            url
        )

    @admin.display(description="Category")
    def category_badge(self, obj):
        return format_html(
            '<span style="background:rgba(56,189,248,0.15); color:#38bdf8; padding:3px 8px; border-radius:4px; font-weight:700; font-size:11px;">{}</span>',
            obj.category.upper()
        )

    @admin.action(description="✓ Publish selected articles (Live in Knowledge Hub)")
    def publish_articles(self, request, queryset):
        count = queryset.update(status='published', is_published=True)
        self.message_user(request, f"{count} article(s) published live.")

    @admin.action(description="Set selected as Draft (Unpublish)")
    def draft_articles(self, request, queryset):
        count = queryset.update(status='draft', is_published=False)
        self.message_user(request, f"{count} article(s) reverted to Draft.")

    @admin.action(description="★ Feature on Knowledge Hub Homepage")
    def feature_articles(self, request, queryset):
        count = queryset.update(is_featured=True)
        self.message_user(request, f"{count} article(s) featured.")
