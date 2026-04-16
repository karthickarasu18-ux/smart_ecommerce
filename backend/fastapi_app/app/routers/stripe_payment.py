import os
import stripe
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from dotenv import load_dotenv

from app.core.database import get_db
from app.models.order import Order
from app.models.payment import Payment
from app.models.notification import Notification
from app.schemas.stripe import StripeCheckoutRequest

load_dotenv()

router = APIRouter(prefix="/stripe", tags=["Stripe Payment"])


def get_settings():
    stripe_key = os.getenv("STRIPE_SECRET_KEY", "").strip()
    success_url = os.getenv("STRIPE_SUCCESS_URL", "").strip()
    cancel_url = os.getenv("STRIPE_CANCEL_URL", "").strip()

    if not stripe_key:
        raise HTTPException(status_code=500, detail="STRIPE_SECRET_KEY missing in .env")

    if not stripe_key.startswith("sk_test_") and not stripe_key.startswith("sk_live_"):
        raise HTTPException(
            status_code=500,
            detail="Wrong Stripe key. Use SECRET key only (starts with sk_test_ or sk_live_)"
        )

    if not success_url:
        raise HTTPException(status_code=500, detail="STRIPE_SUCCESS_URL missing in .env")

    if not cancel_url:
        raise HTTPException(status_code=500, detail="STRIPE_CANCEL_URL missing in .env")

    return stripe_key, success_url, cancel_url


@router.get("/debug")
def stripe_debug():
    stripe_key = os.getenv("STRIPE_SECRET_KEY", "").strip()
    return {
        "stripe_key_found": bool(stripe_key),
        "stripe_key_prefix": stripe_key[:8] if stripe_key else None,
        "success_url": os.getenv("STRIPE_SUCCESS_URL", "").strip(),
        "cancel_url": os.getenv("STRIPE_CANCEL_URL", "").strip(),
    }


@router.post("/create-checkout-session")
def create_checkout_session(data: StripeCheckoutRequest, db: Session = Depends(get_db)):
    stripe_key, success_url, cancel_url = get_settings()
    stripe.api_key = stripe_key

    order = db.query(Order).filter(Order.id == data.order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    payment = db.query(Payment).filter(Payment.order_id == order.id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment record not found")

    if order.payment_status == "SUCCESS":
        raise HTTPException(status_code=400, detail="Order already paid")

    amount = float(order.total_amount)
    if amount <= 0:
        raise HTTPException(status_code=400, detail="Order total must be greater than 0")

    try:
        session = stripe.checkout.Session.create(
            mode="payment",
            line_items=[
                {
                    "price_data": {
                        "currency": "usd",
                        "product_data": {
                            "name": f"Order #{order.id}",
                            "description": f"Payment for order #{order.id}",
                        },
                        "unit_amount": int(amount * 100),
                    },
                    "quantity": 1,
                }
            ],
            success_url=f"{success_url}?order_id={order.id}",
            cancel_url=f"{cancel_url}?order_id={order.id}",
            client_reference_id=str(order.id),
            metadata={
                "order_id": str(order.id),
                "payment_id": str(payment.id),
                "user_id": str(order.user_id),
            },
        )

        payment.transaction_id = session.id
        db.commit()

        return {
            "message": "Stripe checkout session created",
            "checkout_url": session.url,
            "session_id": session.id
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Stripe checkout failed: {str(e)}")


@router.get("/success")
def stripe_success(order_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    payment = db.query(Payment).filter(Payment.order_id == order.id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")

    payment.status = "SUCCESS"
    order.payment_status = "SUCCESS"
    order.order_status = "CONFIRMED"

    db.add(Notification(
        user_id=order.user_id,
        type="PAYMENT_SUCCESS",
        message=f"Payment successful for order #{order.id} via Stripe."
    ))
    db.commit()

    return {
        "message": "Payment successful",
        "order_id": order.id,
        "payment_status": order.payment_status,
        "order_status": order.order_status
    }


@router.get("/cancel")
def stripe_cancel(order_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    payment = db.query(Payment).filter(Payment.order_id == order.id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")

    payment.status = "FAILED"
    order.payment_status = "FAILED"
    order.order_status = "PAYMENT_FAILED"

    db.add(Notification(
        user_id=order.user_id,
        type="PAYMENT_FAILED",
        message=f"Payment failed or cancelled for order #{order.id}."
    ))
    db.commit()

    return {
        "message": "Payment cancelled",
        "order_id": order.id,
        "payment_status": order.payment_status,
        "order_status": order.order_status
    }