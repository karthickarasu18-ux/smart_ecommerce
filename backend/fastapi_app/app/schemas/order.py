from pydantic import BaseModel
from typing import List


class CheckoutRequest(BaseModel):
    user_id: int
    payment_method: str = "CARD"


class PaymentUpdate(BaseModel):
    payment_id: int
    status: str
    transaction_id: str


class OrderItemOut(BaseModel):
    product_id: int
    quantity: int
    price: float

    class Config:
        from_attributes = True


class OrderOut(BaseModel):
    id: int
    user_id: int
    total_amount: float
    payment_status: str
    order_status: str
    items: List[OrderItemOut]

    class Config:
        from_attributes = True