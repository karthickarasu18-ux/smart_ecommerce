from django.db import models


class Order(models.Model):
    user_id = models.IntegerField()
    total_amount = models.FloatField()
    payment_status = models.CharField(max_length=50, default="PENDING")
    order_status = models.CharField(max_length=50, default="PLACED")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "orders"

    def __str__(self):
        return f"Order #{self.id}"


class OrderItem(models.Model):
    order_id = models.IntegerField()
    product_id = models.IntegerField()
    quantity = models.IntegerField()
    price = models.FloatField()

    class Meta:
        db_table = "order_items"

    def __str__(self):
        return f"OrderItem #{self.id}"


class Payment(models.Model):
    order_id = models.IntegerField()
    amount = models.FloatField()
    payment_method = models.CharField(max_length=50, default="CARD")
    transaction_id = models.CharField(max_length=100, blank=True, null=True)
    status = models.CharField(max_length=50, default="PENDING")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "payments"

    def __str__(self):
        return f"Payment #{self.id}"