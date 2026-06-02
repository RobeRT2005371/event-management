import { useState, useEffect } from "react";
import api from "../services/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { resolveEventImageUrl } from "../utils/eventImageHelper";

function Dashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registrationSummary, setRegistrationSummary] = useState([]);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const isStaff = currentUser.role === "staff" || currentUser.role === "admin";

  useEffect(() => {
    fetchEvents();
    if (isStaff) fetchRegistrationSummary();
  }, [isStaff]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await api.get("/events");
      setEvents(res.data || []);
    } catch (err) {
      toast.error("Failed to fetch events");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRegistrationSummary = async () => {
    try {
      setLoadingSummary(true);
      const token = localStorage.getItem("token");
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      const res = await api.get("/register/summary", config);
      setRegistrationSummary(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSummary(false);
    }
  };

  const handleRegister = async (eventId) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please login to register for events");
      return;
    }

    // navigate to the registration page for this event
    navigate(`/register/${eventId}`, { state: { eventId } });
  };

  const filteredEvents = events.filter((event) =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="dashboard-page py-5">
      <div className="container mt-5">
        <div className="d-flex justify-content-center mb-4">
          <div className="input-group w-50">
            <span className="input-group-text bg-white border-end-0">Search</span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control border-start-0"
              placeholder="Search events by title or location"
            />
          </div>
        </div>

        <h2 className="mb-4 fw-bold text-white text-center">Upcoming Events</h2>

        {isStaff && (
          <div className="row mb-4">
            <div className="col-12">
              <div className="card shadow-sm border-primary bg-white">
                <div className="card-body">
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <h5 className="card-title mb-1">Registration Summary</h5>
                      <p className="card-text text-muted mb-0">
                        Total registered students per event.
                      </p>
                    </div>
                    <div className="badge bg-primary fs-6 px-3 py-2">
                      {loadingSummary ? "Loading..." : `${registrationSummary.reduce((sum, item) => sum + Number(item.registrations), 0)} total`}
                    </div>
                  </div>

                  {!loadingSummary && registrationSummary.length > 0 && (
                    <div className="mt-3 row g-3">
                      {registrationSummary.map((item) => (
                        <div className="col-md-3" key={item.event_id}>
                          <div className="p-3 bg-light rounded h-100">
                            <strong>{item.title}</strong>
                            <p className="mb-1 text-muted small">{item.location}</p>
                            <span className="badge bg-secondary">
                              {item.registrations} registrations
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center text-white py-5">
            <p>Loading events...</p>
          </div>
        ) : (
          <div className="row">
            {filteredEvents.length > 0 ? (
              filteredEvents.map(event => (
                <div className="col-md-4 mb-4" key={event.id}>
                  <div className="card shadow event-card">
                    <img
                      src={resolveEventImageUrl(event.image, event.title)}
                      className="card-img-top"
                      alt={event.title}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = resolveEventImageUrl(null, event.title);
                      }}
                    />
                    <div className="card-body">
                      <h5 className="card-title fw-bold">{event.title}</h5>
                      {event.description && (
                        <p className="card-text small text-muted">{event.description}</p>
                      )}
                      <p className="card-text">
                        📅 {new Date(event.date).toLocaleDateString()} <br />
                        📍 {event.location}
                      </p>
                      <button 
                        className="btn btn-primary w-100"
                        onClick={() => handleRegister(event.id)}
                      >
                        Register
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-12 text-center text-white py-5">
                No events match your search.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;