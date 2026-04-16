from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.cart import CartItem
from app.models.user import User
from app.models.product import Product
from app.schemas.cart import CartAdd, CartUpdate

router = APIRouter(prefix="/cart", tags=["Cart"])


@router.post("/add")
def add_to_cart(data: CartAdd, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == data.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    product = db.query(Product).filter(Product.id == data.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if data.quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be greater than 0")

    if product.stock <= 0:
        raise HTTPException(status_code=400, detail="Product is out of stock")

    existing_item = db.query(CartItem).filter(
        CartItem.user_id == data.user_id,
        CartItem.product_id == data.product_id
    ).first()

    if existing_item:
        new_quantity = existing_item.quantity + data.quantity

        if new_quantity > product.stock:
            raise HTTPException(
                status_code=400,
                detail=f"Not enough stock. Available stock is {product.stock}, current cart quantity is {existing_item.quantity}"
            )

        existing_item.quantity = new_quantity
        db.commit()
        db.refresh(existing_item)

        return {
            "message": "Cart updated successfully",
            "cart_item_id": existing_item.id,
            "quantity": existing_item.quantity
        }

    if data.quantity > product.stock:
        raise HTTPException(
            status_code=400,
            detail=f"Not enough stock. Available stock is {product.stock}"
        )

    new_item = CartItem(
        user_id=data.user_id,
        product_id=data.product_id,
        quantity=data.quantity
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)

    return {
        "message": "Product added to cart",
        "cart_item_id": new_item.id,
        "quantity": new_item.quantity
    }


@router.get("/{user_id}")
def view_cart(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    cart_items = db.query(CartItem).filter(CartItem.user_id == user_id).all()

    result = []
    total = 0

    for item in cart_items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if product:
            subtotal = product.price * item.quantity
            total += subtotal
            result.append({
                "id": item.id,
                "user_id": item.user_id,
                "product_id": item.product_id,
                "quantity": item.quantity,
                "product_name": product.name,
                "product_price": product.price,
                "subtotal": subtotal
            })

    return {
        "user_id": user_id,
        "items": result,
        "total": total
    }


@router.put("/update/{cart_item_id}")
def update_cart(cart_item_id: int, data: CartUpdate, db: Session = Depends(get_db)):
    cart_item = db.query(CartItem).filter(CartItem.id == cart_item_id).first()
    if not cart_item:
        raise HTTPException(status_code=404, detail="Cart item not found")

    product = db.query(Product).filter(Product.id == cart_item.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if data.quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be greater than 0")

    if data.quantity > product.stock:
        raise HTTPException(
            status_code=400,
            detail=f"Not enough stock. Available stock is {product.stock}"
        )

    cart_item.quantity = data.quantity
    db.commit()
    db.refresh(cart_item)

    return {
        "message": "Cart updated successfully",
        "cart_item_id": cart_item.id,
        "quantity": cart_item.quantity
    }


@router.delete("/remove/{cart_item_id}")
def remove_cart_item(cart_item_id: int, db: Session = Depends(get_db)):
    cart_item = db.query(CartItem).filter(CartItem.id == cart_item_id).first()
    if not cart_item:
        raise HTTPException(status_code=404, detail="Cart item not found")

    db.delete(cart_item)
    db.commit()

    return {"message": "Item removed from cart"}