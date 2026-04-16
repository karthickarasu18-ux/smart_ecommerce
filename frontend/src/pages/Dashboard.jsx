import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [cart, setCart] = useState({ items: [], total: 0 });

  const user = JSON.parse(localStorage.getItem("user"));

  const fetchData = async () => {
    if (!user) return;

    try {
      const ordersRes = await api.get(`/orders/${user.id}`);
      setOrders(ordersRes.data);
    } catch {
      setOrders([]);
    }

    try {
      const notificationsRes = await api.get(`/notifications/${user.id}`);
      setNotifications(notificationsRes.data);
    } catch {
      setNotifications([]);
    }

    try {
      const cartRes = await api.get(`/cart/${user.id}`);
      setCart(cartRes.data);
    } catch {
      setCart({ items: [], total: 0 });
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalOrders = orders.length;
  const successOrders = orders.filter((o) => o.payment_status === "SUCCESS").length;
  const pendingOrders = orders.filter((o) => o.payment_status === "PENDING").length;
  const unreadNotifications = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="page-container">
      <div className="card hero-card">
        <h2 className="page-title">Dashboard</h2>
        <p className="page-subtitle">Hello {user?.name}, here is your shopping summary.</p>
      </div>

      <div className="card user-box">
        <div>
          <p><strong>Name:</strong> {user?.name}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Role:</strong> {user?.role}</p>
        </div>
        <div>
          <p className="small-text">Track your cart, payments, orders, and notifications in one place.</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-box">
          <h3>Total Orders</h3>
          <p>{totalOrders}</p>
        </div>

        <div className="dashboard-box">
          <h3>Successful Orders</h3>
          <p>{successOrders}</p>
        </div>

        <div className="dashboard-box">
          <h3>Pending Orders</h3>
          <p>{pendingOrders}</p>
        </div>

        <div className="dashboard-box">
          <h3>Cart Total</h3>
          <p>{cart?.total || 0}</p>
        </div>

        <div className="dashboard-box">
          <h3>Cart Items</h3>
          <p>{cart?.items?.length || 0}</p>
        </div>

        <div className="dashboard-box">
          <h3>Unread Notifications</h3>
          <p>{unreadNotifications}</p>
        </div>
      </div>
    </div>
  );
}