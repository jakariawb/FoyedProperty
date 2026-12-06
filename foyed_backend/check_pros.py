import os, django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "foyed_backend.settings")
django.setup()

from professionals.models import Professional, ProfessionalApplication

print("Total Professionals in DB:", Professional.objects.count())
for p in Professional.objects.all():
    print(f"ID={p.id} | Name={p.name} | Profession={p.profession} | Active={p.is_active} | Verified={p.is_verified}")
