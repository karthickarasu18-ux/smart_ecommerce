from django.http import JsonResponse
from django.db.models import Sum
from orders.models import Order
from catalog.models import Product


def analytics_dashboard(request):
    total_orders = Order.objects.count()

    total_sales = (
        Order.objects.filter(payment_status="SUCCESS").aggregate(total=Sum("total_amount"))["total"] or 0
    )

    confirmed_orders = Order.objects.filter(order_status="CONFIRMED").count()
    low_stock_products = Product.objects.filter(stock__lt=5).count()

    return JsonResponse({
        "total_orders": total_orders,
        "total_sales": total_sales,
        "confirmed_orders": confirmed_orders,
        "low_stock_products": low_stock_products,
    })