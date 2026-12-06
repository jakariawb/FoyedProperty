import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.db.models import Q, F
from .models import Article

def serialize_article(a, full=True):
    data = {
        'id': a.id,
        'title': a.title,
        'slug': a.slug,
        'category': a.category,
        'category_display': a.get_category_display(),
        'author_name': a.author_name,
        'author_role': a.author_role,
        'read_time': a.read_time,
        'summary': a.summary,
        'cover_image_url': a.cover_image_url,
        'is_featured': a.is_featured,
        'is_published': a.is_published,
        'view_count': a.view_count,
        'published_date': str(a.published_date),
    }
    if full:
        data['content'] = a.content
    return data


def article_list(request):
    """
    GET /api/articles/
    Filter by category, is_featured, search
    """
    qs = Article.objects.filter(is_published=True)

    category = request.GET.get('category')
    if category:
        qs = qs.filter(category__iexact=category)

    featured = request.GET.get('featured')
    if featured in ['true', '1']:
        qs = qs.filter(is_featured=True)

    search = request.GET.get('search')
    if search:
        qs = qs.filter(
            Q(title__icontains=search) |
            Q(summary__icontains=search) |
            Q(content__icontains=search)
        )

    results = [serialize_article(a, full=False) for a in qs]
    return JsonResponse({
        'total': qs.count(),
        'results': results,
    })


def article_detail(request, slug):
    """
    GET /api/articles/<slug>/
    Increments view count and returns complete article body + related articles suggestion
    """
    try:
        if slug.isdigit():
            article = Article.objects.get(pk=int(slug))
        else:
            article = Article.objects.get(slug=slug)
    except Article.DoesNotExist:
        return JsonResponse({'error': 'Knowledge article not found'}, status=404)

    # Increment view count
    Article.objects.filter(pk=article.pk).update(view_count=F('view_count') + 1)
    article.refresh_from_db()

    data = serialize_article(article, full=True)

    # Related articles suggestion logic
    related = Article.objects.filter(
        category=article.category,
        is_published=True
    ).exclude(pk=article.pk)[:3]
    data['related_articles'] = [serialize_article(r, full=False) for r in related]

    return JsonResponse(data)


@csrf_exempt
def article_publish(request):
    """
    POST /api/articles/publish/
    Publish an educational article from editorial desk
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed. Use POST.'}, status=405)

    try:
        data = json.loads(request.body.decode('utf-8')) if request.body else request.POST.dict()
    except Exception:
        data = request.POST.dict()

    title = data.get('title')
    content = data.get('content')
    if not title or not content:
        return JsonResponse({'error': 'Title and content are required.'}, status=400)

    article = Article.objects.create(
        title=title,
        category=data.get('category', 'land_documents'),
        author_name=data.get('author_name', 'FoyedProperty Legal Research Desk'),
        author_role=data.get('author_role', 'Senior Title Counsel'),
        read_time=data.get('read_time', '5 min read'),
        summary=data.get('summary', title),
        content=content,
        cover_image_url=data.get('cover_image_url', ''),
        is_featured=bool(data.get('is_featured', False)),
        is_published=True,
    )

    return JsonResponse({
        'success': True,
        'message': 'Article published to Knowledge Hub successfully.',
        'article': serialize_article(article, full=True)
    }, status=201)
