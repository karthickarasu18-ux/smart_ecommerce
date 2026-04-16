from pydantic import BaseModel


class StripeCheckoutRequest(BaseModel):
    order_id: int