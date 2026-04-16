import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Cart() {
  const [cart, setCart] = useState(null);
  const user = JSON.parse(localStorage.getItem("user"));

  const fetchCart = async () => {
    if (!user) return;
    const res = await api.get(`/cart/${user.id}`);
    setCart(res.data);
  };

  const removeItem = async (id) => {
    await api.delete(`/cart/remove/${id}`);
    fetchCart();
  };

  const updateQty = async (id, qty) => {
    if (qty < 1) return;
    await api.put(`/cart/update/${id}`, { quantity: qty });
    fetchCart();
  };

  const checkoutAndPay = async () => {
    const orderRes = await api.post("/orders/checkout", {
      user_id: user.id,
      payment_method: "CARD",
    });

    const stripeRes = await api.post("/stripe/create-checkout-session", {
      order_id: orderRes.data.order_id,
    });

    window.location.href = stripeRes.data.checkout_url;
  };

  useEffect(() => {
    fetchCart();
  }, []);

  return (
    <div className="page-container">
      <h2 className="page-title">My Cart</h2>
      <p className="page-subtitle">Review your cart and continue to secure payment.</p>

      {cart?.items?.length > 0 ? (
        <>
          {cart.items.map((item) => (
            <div key={item.id} className="card">
              <h3>{item.product_name}</h3>
              <p><strong>Price:</strong> {item.product_price}</p>

              <div className="quantity-box">
                <button className="btn btn-warning" onClick={() => updateQty(item.id, item.quantity - 1)}>-</button>
                <span><strong>{item.quantity}</strong></span>
                <button className="btn btn-success" onClick={() => updateQty(item.id, item.quantity + 1)}>+</button>
              </div>

              <p><strong>Subtotal:</strong> {item.subtotal}</p>

              <button className="btn btn-danger" onClick={() => removeItem(item.id)}>
                Remove
              </button>
            </div>
          ))}

          <div className="total-box">Total: {cart.total}</div>

          <button className="btn btn-primary" onClick={checkoutAndPay}>
            Checkout and Pay with Stripe
          </button>
        </>
      ) : (
        <p className="empty-text">Cart is empty</p>
      )}
    </div>
  );
}