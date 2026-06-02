import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import api from "../services/api";
import { toast } from "react-toastify";
import { resolveEventImageUrl } from "../utils/eventImageHelper";

function Register() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [event, setEvent] = useState(location.state?.event || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!event) {
      const fetchEvent = async () => {
        try {
          const res = await api.get(`/events/${id}`);
          setEvent(res.data);
        } catch (err) {
          toast.error("Failed to load event details");
        }
      };
      fetchEvent();
    }
  }, [event, id]);

  const handleConfirm = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please login to register for events");
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await api.post("/register", { eventId: event.id }, config);
      toast.success("Registered successfully");
      navigate("/profile");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  if (!event) return <div className="container mt-4">Loading event...</div>;

  return (
    <div className="container mt-4">
      <h2>Register for: {event.title}</h2>
      <img
        src={resolveEventImageUrl(event.image, event.title)}
        alt="event"
        className="img-fluid mb-3"
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = resolveEventImageUrl(null, event.title);
        }}
      />
      <p>{event.description}</p>
      <p>📅 {new Date(event.date).toLocaleDateString()}</p>
      <p>📍 {event.location}</p>

      <h4>Your Info</h4>
      <p>{JSON.parse(localStorage.getItem("user"))?.name}</p>

      <button className="btn btn-primary" onClick={handleConfirm} disabled={loading}>
        {loading ? "Registering..." : "Confirm Registration"}
      </button>
    </div>
  );
}

export default Register;
