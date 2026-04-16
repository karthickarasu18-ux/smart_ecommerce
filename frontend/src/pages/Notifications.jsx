import { useEffect, useState } from "react";
import api from "../api/axios";

function getBadgeClass(type) {
  if (type.includes("SUCCESS")) return "badge badge-success";
  if (type.includes("FAILED")) return "badge badge-danger";
  return "badge badge-warning";
}

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const user = JSON.parse(localStorage.getItem("user"));

  const fetchNotifications = async () => {
    const res = await api.get(`/notifications/${user.id}`);
    setNotifications(res.data);
  };

  const markAsRead = async (notificationId) => {
    await api.put(`/notifications/read/${notificationId}`);
    fetchNotifications();
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  return (
    <div className="page-container">
      <h2 className="page-title">Notifications</h2>
      <p className="page-subtitle">Stay updated about your payments, orders, and status changes.</p>

      {notifications.length > 0 ? (
        notifications.map((note) => (
          <div key={note.id} className="card notification-card">
            <h3>{note.type}</h3>
            <p className="notification-meta">{note.created_at}</p>
            <p>{note.message}</p>

            <div className="section-actions">
              <span className={getBadgeClass(note.type)}>
                {note.is_read ? "Read" : "Unread"}
              </span>

              {!note.is_read && (
                <button className="btn btn-primary" onClick={() => markAsRead(note.id)}>
                  Mark as Read
                </button>
              )}
            </div>
          </div>
        ))
      ) : (
        <p className="empty-text">No notifications found.</p>
      )}
    </div>
  );
}