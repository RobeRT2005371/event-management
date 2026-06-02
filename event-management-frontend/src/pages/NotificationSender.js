import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";

function NotificationSender() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [userId, setUserId] = useState("");
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        };
        const res = await api.get("/users", config);
        setUsers(res.data || []);
      } catch (err) {
        console.error(err);
      }
    };

    fetchUsers();
  }, []);

  const filteredUsers = users
    .filter((user) => user.verified)
    .filter((user) => {
      const term = searchTerm.toLowerCase();
      return (
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term)
      );
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !message) {
      toast.error("Title and message are required.");
      return;
    }

    setLoading(true);
    try {
      const body = { title, message };
      if (userId) {
        body.userId = Number(userId);
      }
      const config = {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      };
      await api.post("/notifications", body, config);
      toast.success("Notification sent successfully.");
      setTitle("");
      setMessage("");
      setUserId("");
      setSearchTerm("");
      navigate("/notifications");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to send notification.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-4">
      <h2>Send Notification</h2>
      <p className="text-muted">Leave recipient blank to send to all verified users.</p>
      <form onSubmit={handleSubmit} className="w-75">
        <div className="mb-3">
          <label className="form-label">Title</label>
          <input
            type="text"
            className="form-control"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Notification title"
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Message</label>
          <textarea
            className="form-control"
            rows="5"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Notification message"
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Search recipients</label>
          <input
            type="text"
            className="form-control mb-2"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name or email"
          />
          <select
            className="form-select"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
          >
            <option value="">All users</option>
            {filteredUsers.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>
        </div>

        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Sending..." : "Send Notification"}
        </button>
      </form>
    </div>
  );
}

export default NotificationSender;
