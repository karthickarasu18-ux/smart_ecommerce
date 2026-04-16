from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.payment import Payment
from app.models.notification import Notification

router = APIRouter(prefix="/admin-api", tags=["Admin API"])


@router.get("/orders")
def get_all_orders(db: Session = Depends(get_db)):
    orders = db.query(Order).order_by(Order.created_at.desc()).all()

    result = []
    for order in orders:
        items = db.query(OrderItem).filter(OrderItem.order_id == order.id).all()
        payment = db.query(Payment).filter(Payment.order_id == order.id).first()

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
            ],
            "payment": {
                "payment_id": payment.id if payment else None,
                "status": payment.status if payment else None,
                "transaction_id": payment.transaction_id if payment else None,
                "payment_method": payment.payment_method if payment else None,
            }
        })

    return result


@router.put("/orders/{order_id}/status")
def update_order_status(order_id: int, status: str, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    order.order_status = status.upper()

    notification = Notification(
        user_id=order.user_id,
        type="ORDER_STATUS_UPDATED",
        message=f"Your order #{order.id} status was updated to {order.order_status}."
    )
    db.add(notification)
    db.commit()

    return {"message": "Order status updated successfully", "order_id": order.id, "order_status": order.order_status}


@router.put("/payments/{payment_id}/status")
def update_payment_status(payment_id: int, status: str, db: Session = Depends(get_db)):
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")

    payment.status = status.upper()

    order = db.query(Order).filter(Order.id == payment.order_id).first()
    if order:
        order.payment_status = status.upper()

        if status.upper() == "SUCCESS":
            order.order_status = "CONFIRMED"
            note_message = f"Payment successful for order #{order.id}."
            note_type = "PAYMENT_SUCCESS"
        elif status.upper() == "FAILED":
            order.order_status = "PAYMENT_FAILED"
            note_message = f"Payment failed for order #{order.id}."
            note_type = "PAYMENT_FAILED"
        else:
            note_message = f"Payment updated for order #{order.id}."
            note_type = "PAYMENT_UPDATED"

        notification = Notification(
            user_id=order.user_id,
            type=note_type,
            message=note_message
        )
        db.add(notification)

    db.commit()

    return {
        "message": "Payment status updated successfully",
        "payment_id": payment.id,
        "status": payment.status
    }