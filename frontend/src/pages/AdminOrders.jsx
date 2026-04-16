import { useEffect, useState } from "react";
import api from "../api/axios";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);

  const fetchOrders = async () => {
    try {
      const res = await api.get("/admin-api/orders");
      setOrders(res.data);
    } catch (err) {
      alert("Failed to fetch admin orders");
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await api.put(`/admin-api/orders/${orderId}/status?status=${status}`);
      alert("Order status updated");
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to update order status");
    }
  };

  const updatePaymentStatus = async (paymentId, status) => {
    try {
      await api.put(`/admin-api/payments/${paymentId}/status?status=${status}`);
      alert("Payment status updated");
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to update payment status");
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div className="page-container">
      <h2 className="page-title">Admin Order Management</h2>
      <p className="page-subtitle">View all orders and update order/payment statuses.</p>

      {orders.length > 0 ? (
        orders.map((order) => (
          <div key={order.order_id} className="card">
            <h3>Order #{order.order_id}</h3>
            <p><strong>User ID:</strong> {order.user_id}</p>
            <p><strong>Total:</strong> {order.total_amount}</p>
            <p><strong>Order Status:</strong> {order.order_status}</p>
            <p><strong>Payment Status:</strong> {order.payment_status}</p>
            <p><strong>Created:</strong> {order.created_at}</p>

            <div className="order-items-box">
              {order.items?.map((item, index) => (
                <div key={index} className="order-item-line">
                  Product ID: {item.product_id} | Quantity: {item.quantity} | Price: {item.price}
                </div>
              ))}
            </div>

            <div className="section-actions">
              <button className="btn btn-warning" onClick={() => updateOrderStatus(order.order_id, "SHIPPED")}>
                Mark Shipped
              </button>

              <button className="btn btn-success" onClick={() => updateOrderStatus(order.order_id, "DELIVERED")}>
                Mark Delivered
              </button>

              {order.payment?.payment_id && (
                <>
                  <button
                    className="btn btn-primary"
                    onClick={() => updatePaymentStatus(order.payment.payment_id, "SUCCESS")}
                  >
                    Payment Success
                  </button>

                  <button
                    className="btn btn-danger"
                    onClick={() => updatePaymentStatus(order.payment.payment_id, "FAILED")}
                  >
                    Payment Failed
                  </button>
                </>
              )}
            </div>
          </div>
        ))
      ) : (
        <p className="empty-text">No orders found.</p>
      )}
    </div>
  );
}