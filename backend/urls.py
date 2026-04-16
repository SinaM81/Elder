
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/accounts/', include('accounts.urls')),
    path('api/diet/', include('diet.urls')),
    path('api/reminiscence/', include('reminiscence.urls')),
    path('api/mood/', include('mood.urls')),
    path('api/articles/', include('articles.urls')),
     path('api/psychological/', include('psychological.urls')),
     path('api/games/', include('games.urls')),

]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)