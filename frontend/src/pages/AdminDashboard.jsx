import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

export default function AdminDashboard() {
  const adminUser = JSON.parse(localStorage.getItem("admin_user"));
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    fetch("http://127.0.0.1:8001/analytics/")
      .then((res) => res.json())
      .then((data) => setAnalytics(data))
      .catch(() => setAnalytics(null));
  }, []);

  return (
    <div className="page-container">
      <div className="card hero-card">
        <h2 className="page-title">Admin Dashboard</h2>
        <p className="page-subtitle">Manage products, orders, analytics, and reports from one place.</p>
      </div>

      <div className="card user-box">
        <div>
          <p><strong>Name:</strong> {adminUser?.name}</p>
          <p><strong>Email:</strong> {adminUser?.email}</p>
          <p><strong>Role:</strong> {adminUser?.role}</p>
        </div>
        <div>
          <p className="small-text">Admin tools are ready below.</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-box">
          <h3>Total Orders</h3>
          <p>{analytics?.total_orders ?? "--"}</p>
        </div>

        <div className="dashboard-box">
          <h3>Total Sales</h3>
          <p>{analytics?.total_sales ?? "--"}</p>
        </div>

        <div className="dashboard-box">
          <h3>Confirmed Orders</h3>
          <p>{analytics?.confirmed_orders ?? "--"}</p>
        </div>

        <div className="dashboard-box">
          <h3>Low Stock Products</h3>
          <p>{analytics?.low_stock_products ?? "--"}</p>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: "14px" }}>Admin Quick Actions</h3>

        <div className="section-actions">
          <Link className="btn btn-primary" to="/admin-products">
            Manage Products
          </Link>

          <Link className="btn btn-warning" to="/admin-orders">
            Manage Orders
          </Link>

          <a
            className="btn btn-dark"
            href="http://127.0.0.1:8001/admin/"
            target="_blank"
            rel="noreferrer"
          >
            Open Django Admin
          </a>

          <a
            className="btn btn-primary"
            href="http://127.0.0.1:8001/analytics/"
            target="_blank"
            rel="noreferrer"
          >
            Open Analytics
          </a>

          <a
            className="btn btn-success"
            href="http://127.0.0.1:8001/reports/orders/csv/"
            target="_blank"
            rel="noreferrer"
          >
            Orders CSV
          </a>

          <a
            className="btn btn-success"
            href="http://127.0.0.1:8001/reports/products/csv/"
            target="_blank"
            rel="noreferrer"
          >
            Products CSV
          </a>

          <a
            className="btn btn-warning"
            href="http://127.0.0.1:8001/reports/sales/pdf/"
            target="_blank"
            rel="noreferrer"
          >
            Sales PDF
          </a>
        </div>
      </div>
    </div>
  );
}