from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.user import User
from app.models.product import Product
from app.models.cart import CartItem
from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.payment import Payment
from app.models.notification import Notification
from app.schemas.order import CheckoutRequest, PaymentUpdate

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.post("/checkout")
def checkout(data: CheckoutRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == data.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    cart_items = db.query(CartItem).filter(CartItem.user_id == data.user_id).all()
    if not cart_items:
        raise HTTPException(status_code=400, detail="Cart is empty")

    total_amount = 0
    order_products = []

    for item in cart_items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")

        if product.stock < item.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Not enough stock for product: {product.name}"
            )

        subtotal = product.price * item.quantity
        total_amount += subtotal

        order_products.append({
            "product_id": product.id,
            "quantity": item.quantity,
            "price": product.price,
            "name": product.name
        })

    new_order = Order(
        user_id=data.user_id,
        total_amount=total_amount,
        payment_status="PENDING",
        order_status="PLACED"
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)

    for item in order_products:
        order_item = OrderItem(
            order_id=new_order.id,
            product_id=item["product_id"],
            quantity=item["quantity"],
            price=item["price"]
        )
        db.add(order_item)

        product = db.query(Product).filter(Product.id == item["product_id"]).first()
        product.stock -= item["quantity"]

    payment = Payment(
        order_id=new_order.id,
        amount=total_amount,
        payment_method=data.payment_method,
        status="PENDING"
    )
    db.add(payment)
    db.flush()

    notification = Notification(
        user_id=data.user_id,
        type="ORDER_PLACED",
        message=f"Your order #{new_order.id} has been placed successfully."
    )
    db.add(notification)

    for cart_item in cart_items:
        db.delete(cart_item)

    db.commit()

    return {
        "message": "Order created successfully",
        "order_id": new_order.id,
        "payment_id": payment.id,
        "total_amount": total_amount,
        "payment_status": "PENDING",
        "order_status": "PLACED"
    }


@router.get("/{user_id}")
def get_user_orders(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    orders = db.query(Order).filter(Order.user_id == user_id).all()

    result = []
    for order in orders:
        items = db.query(OrderItem).filter(OrderItem.order_id == order.id).all()
        result.append({
            "order_id": order.id,
            "user_id": order.user_id,
            "total_amount": order.total_amount,
            "payment_status": order.payment_status,
            "order_status": order.order_status,
            "created_at": order.created_at,
            "items": [
                {
                    "product_id": item.product_id,
                    "quantity": item.quantity,
                    "price": item.price
                }
                for item in items
            ]
        })

    return result


@router.get("/details/{order_id}")
def get_order_details(order_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    items = db.query(OrderItem).filter(OrderItem.order_id == order_id).all()
    payment = db.query(Payment).filter(Payment.order_id == order_id).first()

    return {
        "order_id": order.id,
        "user_id": order.user_id,
        "total_amount": order.total_amount,
        "payment_status": order.payment_status,
        "order_status": order.order_status,
        "created_at": order.created_at,
        "items": [
            {
                "product_id": item.product_id,
                "quantity": item.quantity,
                "price": item.price
            }
            for item in items
        ],
        "payment": {
            "payment_id": payment.id if payment else None,
            "amount": payment.amount if payment else None,
            "payment_method": payment.payment_method if payment else None,
            "transaction_id": payment.transaction_id if payment else None,
            "status": payment.status if payment else None
        }
    }


@router.put("/payment/update")
def update_payment(data: PaymentUpdate, db: Session = Depends(get_db)):
    payment = db.query(Payment).filter(Payment.id == data.payment_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")

    payment.status = data.status.upper()
    payment.transaction_id = data.transaction_id

    order = db.query(Order).filter(Order.id == payment.order_id).first()
    if order:
        order.payment_status = data.status.upper()

        if data.status.upper() == "SUCCESS":
            order.order_status = "CONFIRMED"
            notification_message = f"Payment successful for order #{order.id}."
            notification_type = "PAYMENT_SUCCESS"
        elif data.status.upper() == "FAILED":
            order.order_status = "PAYMENT_FAILED"
            notification_message = f"Payment failed for order #{order.id}."
            notification_type = "PAYMENT_FAILED"
        else:
            notification_message = f"Payment updated for order #{order.id}."
            notification_type = "PAYMENT_UPDATED"

        notification = Notification(
            user_id=order.user_id,
            type=notification_type,
            message=notification_message
        )
        db.add(notification)

    db.commit()

    return {
        "message": "Payment updated successfully",
        "payment_id": payment.id,
        "order_id": payment.order_id,
        "payment_status": payment.status
    }