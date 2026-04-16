from django.urls import path
from .views import export_orders_csv, export_products_csv, export_sales_pdf

urlpatterns = [
    path("orders/csv/", export_orders_csv, name="export_orders_csv"),
    path("products/csv/", export_products_csv, name="export_products_csv"),
    path("sales/pdf/", export_sales_pdf, name="export_sales_pdf"),
]