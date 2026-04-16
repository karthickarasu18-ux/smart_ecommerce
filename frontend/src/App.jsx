import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import Orders from "./pages/Orders";
import Notifications from "./pages/Notifications";
import Dashboard from "./pages/Dashboard";
import OrderDetails from "./pages/OrderDetails";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProducts from "./pages/AdminProducts";
import AdminOrders from "./pages/AdminOrders";

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const adminUser = JSON.parse(localStorage.getItem("admin_user"));

  const handleUserLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    alert("User logged out successfully");
    navigate("/login");
  };

  const handleAdminLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");
    alert("Admin logged out successfully");
    navigate("/admin-login");
  };

  return (
    <nav className="navbar">
      <div className="brand-title">Smart E-Commerce</div>

      <div className="nav-links">
        {!user && !adminUser && <Link className="nav-link" to="/">Register</Link>}
        {!user && !adminUser && <Link className="nav-link" to="/login">User Login</Link>}
        {!user && !adminUser && <Link className="nav-link" to="/admin-login">Admin Login</Link>}

        {user && <Link className="nav-link" to="/dashboard">Dashboard</Link>}
        {user && <Link className="nav-link" to="/products">Products</Link>}
        {user && <Link className="nav-link" to="/cart">Cart</Link>}
        {user && <Link className="nav-link" to="/orders">Orders</Link>}
        {user && <Link className="nav-link" to="/notifications">Notifications</Link>}

        {adminUser && <Link className="nav-link" to="/admin-dashboard">Admin Dashboard</Link>}
        {adminUser && <Link className="nav-link" to="/admin-products">Admin Products</Link>}
        {adminUser && <Link className="nav-link" to="/admin-orders">Admin Orders</Link>}

        {user && (
          <button className="btn btn-danger" onClick={handleUserLogout}>
            User Logout
          </button>
        )}

        {adminUser && (
          <button className="btn btn-danger" onClick={handleAdminLogout}>
            Admin Logout
          </button>
        )}
      </div>
    </nav>
  );
}

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  if (!token) {
    return (
      <div className="page-container">
        <div className="card">
          <h2 className="page-title">Access Denied</h2>
          <p className="empty-text">Please login first.</p>
        </div>
      </div>
    );
  }
  return children;
}

function AdminProtectedRoute({ children }) {
  const adminToken = localStorage.getItem("admin_token");
  if (!adminToken) {
    return (
      <div className="page-container">
        <div className="card">
          <h2 className="page-title">Admin Access Denied</h2>
          <p className="empty-text">Please login as admin or staff.</p>
        </div>
      </div>
    );
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar />

        <Routes>
          <Route path="/" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin-login" element={<AdminLogin />} />

          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/products" element={<ProtectedRoute><Products /></ProtectedRoute>} />
          <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="/orders/:orderId" element={<ProtectedRoute><OrderDetails /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />

          <Route path="/admin-dashboard" element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
          <Route path="/admin-products" element={<AdminProtectedRoute><AdminProducts /></AdminProtectedRoute>} />
          <Route path="/admin-orders" element={<AdminProtectedRoute><AdminOrders /></AdminProtectedRoute>} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}