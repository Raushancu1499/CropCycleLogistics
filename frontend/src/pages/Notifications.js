import { BellRing } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import AppFrame from "../components/layout/AppFrame";
import { apiFetch, formatDate } from "../utils/api";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");

  const loadNotifications = async () => {
    try {
      const data = await apiFetch("/notifications");
      setNotifications(Array.isArray(data) ? data : []);
    } catch (loadError) {
      setError(loadError.message);
      setNotifications([]);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markAllRead = async () => {
    try {
      setError("");
      await apiFetch("/notifications/mark-read", { method: "PUT" });
      await loadNotifications();
    } catch (markError) {
      setError(markError.message);
    }
  };

  const metrics = useMemo(() => {
    const unread = notifications.filter((item) => !item.read).length;
    const read = notifications.filter((item) => item.read).length;

    return [
      { label: "Total", value: notifications.length },
      { label: "Unread", value: unread },
      { label: "Read", value: read },
    ];
  }, [notifications]);

  return (
    <AppFrame>
      <section className="page-header">
        <div className="page-header-copy">
          <h1>Notifications</h1>
          <p>Updates on your orders, requests, and insurance.</p>
        </div>
        <div className="button-row">
          <button type="button" className="button button-primary" onClick={markAllRead}>
            Mark all as read
            <BellRing size={16} />
          </button>
        </div>
      </section>

      <section className="card-grid">
        {metrics.map((metric) => (
          <article key={metric.label} className="metric-card">
            <div className="metric-label">{metric.label}</div>
            <div className="metric-value">{metric.value}</div>
          </article>
        ))}
      </section>

      {error ? <div className="alert error">{error}</div> : null}

      <section className="surface-card">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Activity feed</span>
            <h2>Recent product and order updates</h2>
          </div>
        </div>

        <div className="notification-list">
          {notifications.map((notification) => (
            <article
              key={notification._id || notification.message}
              className={`notification-card${notification.read ? " read" : ""}`}
            >
              <div className="button-row notification-card__header">
                <span className={`status-pill ${notification.read ? "closed" : "info"}`}>
                  {notification.read ? "Read" : "Unread"}
                </span>
                {notification.createdAt ? (
                  <span className="record-subtitle">{formatDate(notification.createdAt)}</span>
                ) : null}
              </div>
              <p>{notification.message}</p>
            </article>
          ))}

          {!notifications.length ? (
            <div className="empty-state">
              No notifications yet. New order and inventory updates will appear here.
            </div>
          ) : null}
        </div>
      </section>
    </AppFrame>
  );
}
