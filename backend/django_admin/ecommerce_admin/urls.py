from django.contrib import admin
from django.http import HttpResponse
from django.urls import path, include
from analytics_app.views import analytics_dashboard


def home(request):
    return HttpResponse("Django Admin Backend Working")


urlpatterns = [
    path("", home, name="home"),
    path("admin/", admin.site.urls),
    path("analytics/", analytics_dashboard, name="analytics_dashboard"),
    path("reports/", include("reports.urls")),
]