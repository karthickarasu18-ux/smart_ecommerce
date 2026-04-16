from django.contrib import admin
from .models import Order, OrderItem, Payment


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("id", "user_id", "total_amount", "payment_status", "order_status", "created_at")
    search_fields = ("id", "user_id")
    list_filter = ("payment_status", "order_status")


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ("id", "order_id", "product_id", "quantity", "price")


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("id", "order_id", "amount", "payment_method", "transaction_id", "status", "created_at")
    search_fields = ("transaction_id", "order_id")
    list_filter = ("status", "payment_method")