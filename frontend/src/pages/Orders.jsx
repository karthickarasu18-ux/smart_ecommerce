import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

function getBadgeClass(status) {
  if (status === "SUCCESS" || status === "CONFIRMED") return "badge badge-success";
  if (status === "PENDING" || status === "PLACED") return "badge badge-warning";
  return "badge badge-danger";
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const user = JSON.parse(localStorage.getItem("user"));

  const fetchOrders = async () => {
    const res = await api.get(`/orders/${user.id}`);
    setOrders(res.data);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div className="page-container">
      <h2 className="page-title">My Orders</h2>
      <p className="page-subtitle">Track your payments, order status, and item details.</p>

      {orders.length > 0 ? (
        orders.map((order) => (
          <div key={order.order_id} className="card order-card">
            <h3>Order #{order.order_id}</h3>
            <p className="order-meta">Created: {order.created_at}</p>
            <p><strong>Total:</strong> {order.total_amount}</p>

            <div className="section-actions">
              <span className={getBadgeClass(order.payment_status)}>
                {order.payment_status}
              </span>
              <span className={getBadgeClass(order.order_status)}>
                {order.order_status}
              </span>
              <Link className="btn btn-dark" to={`/orders/${order.order_id}`}>
                View Details
              </Link>
            </div>
          </div>
        ))
      ) : (
        <p className="empty-text">No orders found.</p>
      )}
    </div>
  );
}