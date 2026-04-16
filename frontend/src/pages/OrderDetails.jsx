import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";

function getBadgeClass(status) {
  if (status === "SUCCESS" || status === "CONFIRMED") return "badge badge-success";
  if (status === "PENDING" || status === "PLACED") return "badge badge-warning";
  return "badge badge-danger";
}

export default function OrderDetails() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);

  const fetchOrderDetails = async () => {
    try {
      const res = await api.get(`/orders/details/${orderId}`);
      setOrder(res.data);
    } catch (err) {
      alert("Failed to fetch order details");
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  if (!order) {
    return (
      <div className="page-container">
        <p className="empty-text">Loading order details...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <h2 className="page-title">Order Details</h2>

      <div className="two-col">
        <div>
          <div className="card">
            <h3>Order #{order.order_id}</h3>
            <p><strong>User ID:</strong> {order.user_id}</p>
            <p><strong>Total:</strong> {order.total_amount}</p>

            <div className="section-actions">
              <span className={getBadgeClass(order.payment_status)}>
                {order.payment_status}
              </span>
              <span className={getBadgeClass(order.order_status)}>
                {order.order_status}
              </span>
            </div>
          </div>

          <div className="card">
            <h3>Items</h3>
            <div className="order-items-box">
              {order.items?.length > 0 ? (
                order.items.map((item, index) => (
                  <div key={index} className="order-item-line">
                    Product ID: {item.product_id} | Quantity: {item.quantity} | Price: {item.price}
                  </div>
                ))
              ) : (
                <p className="empty-text">No items found.</p>
              )}
            </div>
          </div>
        </div>

        <div>
          <div className="card">
            <h3>Payment Info</h3>
            <p><strong>Payment ID:</strong> {order.payment?.payment_id}</p>
            <p><strong>Amount:</strong> {order.payment?.amount}</p>
            <p><strong>Method:</strong> {order.payment?.payment_method}</p>
            <p><strong>Transaction ID:</strong> {order.payment?.transaction_id}</p>
            <p><strong>Status:</strong> {order.payment?.status}</p>
          </div>
        </div>
      </div>
    </div>
  );
}