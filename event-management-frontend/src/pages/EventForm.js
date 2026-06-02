import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { toast } from "react-toastify";

function EventForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !date || !location) {
      toast.error("Please fill in all required fields");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please login to create events");
      navigate("/login");
      return;
    }

    setLoading(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      await api.post("/events", { 
        title, 
        description, 
        date, 
        location 
      }, config);
      toast.success("Event created successfully!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create event");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="container mt-4">
        <h2>Create Event</h2>
        <form onSubmit={handleSubmit}>
          <input type="text" className="form-control mb-2"
            placeholder="Title" value={title}
            onChange={(e) => setTitle(e.target.value)}
            required />

          <textarea className="form-control mb-2"
            placeholder="Description" value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="4" />

          <input type="date" className="form-control mb-2"
            value={date} onChange={(e) => setDate(e.target.value)}
            required />

          <input type="text" className="form-control mb-2"
            placeholder="Location" value={location}
            onChange={(e) => setLocation(e.target.value)}
            required />

          <button className="btn btn-success" disabled={loading}>
            {loading ? "Creating..." : "Save Event"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default EventForm;
