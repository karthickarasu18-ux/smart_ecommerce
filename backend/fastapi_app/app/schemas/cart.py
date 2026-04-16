from pydantic import BaseModel


class CartAdd(BaseModel):
    user_id: int
    product_id: int
    quantity: int


class CartUpdate(BaseModel):
    quantity: int