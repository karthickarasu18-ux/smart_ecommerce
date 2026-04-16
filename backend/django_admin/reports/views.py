import csv
from django.http import HttpResponse
from django.db.models import Sum
from reportlab.pdfgen import canvas
from orders.models import Order, Payment
from catalog.models import Product


def export_orders_csv(request):
    response = HttpResponse(content_type="text/csv")
    response["Content-Disposition"] = 'attachment; filename="orders_report.csv"'

    writer = csv.writer(response)
    writer.writerow(["Order ID", "User ID", "Total Amount", "Payment Status", "Order Status", "Created At"])

    orders = Order.objects.all().order_by("-created_at")
    for order in orders:
        writer.writerow([
            order.id,
            order.user_id,
            order.total_amount,
            order.payment_status,
            order.order_status,
            order.created_at,
        ])

    return response


def export_products_csv(request):
    response = HttpResponse(content_type="text/csv")
    response["Content-Disposition"] = 'attachment; filename="products_report.csv"'

    writer = csv.writer(response)
    writer.writerow(["Product ID", "Name", "Price", "Stock", "Category", "Is Active", "Created At"])

    products = Product.objects.all().order_by("-created_at")
    for product in products:
        writer.writerow([
            product.id,
            product.name,
            product.price,
            product.stock,
            product.category,
            product.is_active,
            product.created_at,
        ])

    return response


def export_sales_pdf(request):
    response = HttpResponse(content_type="application/pdf")
    response["Content-Disposition"] = 'attachment; filename="sales_report.pdf"'

    p = canvas.Canvas(response)
    p.setFont("Helvetica-Bold", 16)
    p.drawString(180, 800, "Smart E-Commerce Sales Report")

    total_orders = Order.objects.count()
    successful_payments = Payment.objects.filter(status="SUCCESS").count()
    failed_payments = Payment.objects.filter(status="FAILED").count()
    total_sales = Order.objects.filter(payment_status="SUCCESS").aggregate(
        total=Sum("total_amount")
    )["total"] or 0

    low_stock_count = Product.objects.filter(stock__lt=5).count()

    y = 750
    p.setFont("Helvetica", 12)
    p.drawString(50, y, f"Total Orders: {total_orders}")
    y -= 30
    p.drawString(50, y, f"Successful Payments: {successful_payments}")
    y -= 30
    p.drawString(50, y, f"Failed Payments: {failed_payments}")
    y -= 30
    p.drawString(50, y, f"Total Sales: {total_sales}")
    y -= 30
    p.drawString(50, y, f"Low Stock Products: {low_stock_count}")
    y -= 50

    p.setFont("Helvetica-Bold", 13)
    p.drawString(50, y, "Recent Orders")
    y -= 25

    p.setFont("Helvetica", 10)
    recent_orders = Order.objects.all().order_by("-created_at")[:10]

    for order in recent_orders:
        line = (
            f"Order #{order.id} | User: {order.user_id} | "
            f"Amount: {order.total_amount} | "
            f"Payment: {order.payment_status} | "
            f"Status: {order.order_status}"
        )
        p.drawString(50, y, line[:110])
        y -= 20

        if y < 80:
            p.showPage()
            y = 800
            p.setFont("Helvetica", 10)

    p.showPage()
    p.save()
    return response