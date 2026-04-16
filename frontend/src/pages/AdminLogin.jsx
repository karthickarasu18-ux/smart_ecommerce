import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function AdminLogin() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post("/auth/login", form);
      const user = res.data.user;

      if (user.role !== "admin" && user.role !== "staff") {
        alert("Access denied. This page is only for admin or staff.");
        return;
      }

      localStorage.setItem("admin_token", res.data.access_token);
      localStorage.setItem("admin_user", JSON.stringify(user));

      alert("Admin login successful");
      navigate("/admin-dashboard");
    } catch (err) {
      alert(err.response?.data?.detail || "Admin login failed");
    }
  };

  return (
    <div className="page-container">
      <div className="card form-card">
        <h2 className="page-title">Admin Login</h2>
        <p className="page-subtitle">
          Login using an account with role <strong>admin</strong> or <strong>staff</strong>.
        </p>

        <form onSubmit={handleAdminLogin}>
          <div className="form-group">
            <label className="form-label">Admin Email</label>
            <input
              className="form-input"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter admin email"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter password"
            />
          </div>

          <button className="btn btn-primary" type="submit">
            Login as Admin
          </button>
        </form>
      </div>
    </div>
  );
}