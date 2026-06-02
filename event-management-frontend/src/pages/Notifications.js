import { useEffect, useState } from "react";
import api from "../services/api";
import { toast } from "react-toastify";
import socketService from "../services/socket";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
        const res = await api.get("/notifications", config);
        setNotifications(res.data || []);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load notifications");
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();

    // connect socket and listen for real-time notifications
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (token) {
      const s = socketService.connectSocket(token);
      // server verifies token during handshake; identify fallback kept for older clients
      try { socketService.identify(user?.id); } catch (e) { /* ignore */ }
      s.on('notification', (payload) => {
        toast.info(payload.title || 'New notification');
        setNotifications(n => [{ id: Date.now(), title: payload.title, message: payload.message, read: false, createdAt: new Date().toISOString() }, ...n]);
      });
      s.on('notification_all', (payload) => {
        toast.info(payload.title || 'New notification');
        setNotifications(n => [{ id: Date.now(), title: payload.title, message: payload.message, read: false, createdAt: new Date().toISOString() }, ...n]);
      });
    }
  }, []);

  const markRead = async (id) => {
    try {
      const token = localStorage.getItem("token");
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      await api.post(`/notifications/${id}/read`, {}, config);
      setNotifications(n => n.map(x => x.id === id ? { ...x, read: true } : x));
    } catch (err) {
      console.error(err);
      toast.error("Could not mark notification read");
    }
  };

  return (
    <div className="container mt-4">
      <h2>Notifications</h2>
      <p className="text-muted">Real-time updates shown below. New notifications appear at the top.</p>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="list-group">
          {notifications.length === 0 && <p>No notifications</p>}
          {notifications.map(n => (
            <div key={n.id} className={`list-group-item d-flex justify-content-between align-items-start ${n.read ? 'bg-light text-muted' : ''}`}>
              <div>
                <div className="fw-bold">{n.title || 'Notification'}</div>
                <div className="small">{n.message}</div>
                <div className="small text-muted">{new Date(n.createdAt || n.created_at || Date.now()).toLocaleString()}</div>
              </div>
              {!n.read && (
                <button className="btn btn-sm btn-primary" onClick={() => markRead(n.id)}>Mark read</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;
