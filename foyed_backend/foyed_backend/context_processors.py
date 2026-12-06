"""
Executive Context Processor for FoyedProperty Luxury Admin Panel
Computes real-time enterprise real estate metrics, financial portfolio values,
moderation queue counts, and inventory analytics for the custom admin dashboard.
"""

from decimal import Decimal
from django.db.models import Sum, Count, Q
from django.utils import timezone

def admin_dashboard_metrics(request):
    """
    Supplies rich analytics to admin templates.
    Gracefully handles empty tables or missing apps.
    Optimized to only execute on the executive dashboard (/admin/).
    """
    # Only compute metrics for the main executive admin dashboard to keep all other admin pages and reloads blazing fast
    if request.path not in ['/admin/', '/admin']:
        return {}

    user = getattr(request, 'user', None)
    if not user or not user.is_authenticated or not user.is_staff:
        return {}

    try:
        from listings.models import Property, PropertyInquiry, Category
        from consultancy.models import ConsultationRequest, ConsultancyService
        from professionals.models import Professional, ProfessionalApplication
        from knowledge.models import Article

        # 1. Properties & Portfolio Valuation
        total_properties = Property.objects.count()
        active_properties = Property.objects.filter(status='active').count()
        pending_properties = Property.objects.filter(status='pending').count()
        sold_properties = Property.objects.filter(status='sold').count()

        # Financial Portfolio Total Valuation
        portfolio_sum = Property.objects.filter(status__in=['active', 'pending']).aggregate(total=Sum('price'))['total'] or Decimal('0')
        if portfolio_sum >= 1_000_000:
            portfolio_val_display = f"${(portfolio_sum / 1_000_000):,.1f}M"
        elif portfolio_sum >= 1_000:
            portfolio_val_display = f"${(portfolio_sum / 1_000):,.0f}K"
        else:
            portfolio_val_display = f"${portfolio_sum:,.0f}"

        # Transaction Purpose Breakdown
        sale_count = Property.objects.filter(category='buy').count()
        rent_count = Property.objects.filter(category='rent').count()
        lease_count = Property.objects.filter(category='lease').count()

        # Badges
        trophy_count = Property.objects.filter(badge_type='trophy').count()
        verified_prop_count = Property.objects.filter(is_verified=True).count()

        # 2. Inquiries & Appointments
        total_inquiries = PropertyInquiry.objects.count()
        pending_inquiries = PropertyInquiry.objects.filter(status__in=['pending', 'new']).count()
        confirmed_inquiries = PropertyInquiry.objects.filter(status__in=['confirmed', 'contacted']).count()

        # 3. Consultancy & Advisory
        total_consultations = ConsultationRequest.objects.count()
        pending_consultations = ConsultationRequest.objects.filter(status='pending').count()
        scheduled_consultations = ConsultationRequest.objects.filter(status='scheduled').count()

        # 4. Professional Specialist Network
        total_specialists = Professional.objects.count()
        verified_specialists = Professional.objects.filter(is_verified=True).count()
        pending_specialist_apps = ProfessionalApplication.objects.filter(status='pending').count()

        # 5. Editorial Publishing CMS
        total_articles = Article.objects.count()
        published_articles = Article.objects.filter(status='published').count()
        draft_articles = Article.objects.filter(status='draft').count()

        # 6. Category Distribution (Villas, Penthouses, Apartments, etc.)
        categories_data = []
        total_cat_props = max(total_properties, 1)
        palette = ['#38bdf8', '#d4af37', '#10b981', '#f59e0b', '#a855f7', '#ec4899']
        for idx, cat in enumerate(Category.objects.all()[:6]):
            c_count = cat.properties.count()
            pct = round((c_count / total_cat_props) * 100, 1)
            categories_data.append({
                'id': cat.id,
                'name': cat.name,
                'slug': cat.slug,
                'count': c_count,
                'percentage': pct,
                'color': palette[idx % len(palette)],
                'icon': cat.icon or 'ti ti-building'
            })

        # 7. Recent Moderation Listings & All Recent Properties (Top 6 each)
        recent_pending_listings = Property.objects.filter(status='pending').order_by('-created_at')[:6]
        recent_all_listings = Property.objects.all().order_by('-created_at')[:6]

        # 8. Recent Showing & Tour Inquiries (Top 6)
        recent_showing_inquiries = PropertyInquiry.objects.all().order_by('-created_at')[:6]

        return {
            'fp_metrics': {
                'total_properties': total_properties,
                'active_properties': active_properties,
                'pending_properties': pending_properties,
                'sold_properties': sold_properties,
                'portfolio_val_display': portfolio_val_display,
                'portfolio_sum': float(portfolio_sum),
                'sale_count': sale_count,
                'rent_count': rent_count,
                'lease_count': lease_count,
                'trophy_count': trophy_count,
                'verified_prop_count': verified_prop_count,
                'total_inquiries': total_inquiries,
                'pending_inquiries': pending_inquiries,
                'confirmed_inquiries': confirmed_inquiries,
                'total_consultations': total_consultations,
                'pending_consultations': pending_consultations,
                'scheduled_consultations': scheduled_consultations,
                'total_specialists': total_specialists,
                'verified_specialists': verified_specialists,
                'pending_specialist_apps': pending_specialist_apps,
                'total_articles': total_articles,
                'published_articles': published_articles,
                'draft_articles': draft_articles,
                'categories_data': categories_data,
                'recent_pending_listings': recent_pending_listings,
                'recent_all_listings': recent_all_listings,
                'recent_showing_inquiries': recent_showing_inquiries,
                'server_time': timezone.now().strftime('%Y-%m-%d %H:%M:%S UTC'),
            }
        }
    except Exception as e:
        # Fallback if DB tables not ready or migration in progress
        return {
            'fp_metrics': {
                'error': str(e),
                'pending_properties': 0,
                'total_properties': 0,
            }
        }
