import { useEffect, useState } from "react";
import api from "../services/api";
import { toast } from "react-toastify";
import { resolveEventImageUrl } from "../utils/eventImageHelper";

function StaffRegistrations() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [registrations, setRegistrations] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingRegistrations, setLoadingRegistrations] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoadingEvents(true);
        const res = await api.get("/events");
        setEvents(res.data || []);
        if (res.data?.length) {
          setSelectedEventId(res.data[0].id);
        }
      } catch (err) {
        toast.error("Failed to load events");
        console.error(err);
      } finally {
        setLoadingEvents(false);
      }
    };

    fetchEvents();
  }, []);

  useEffect(() => {
    if (!selectedEventId) return;

    const fetchRegistrations = async () => {
      try {
        setLoadingRegistrations(true);
        const res = await api.get(`/register/event/${selectedEventId}`);
        setRegistrations(res.data || []);
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to load registrations");
        setRegistrations([]);
      } finally {
        setLoadingRegistrations(false);
      }
    };

    fetchRegistrations();
  }, [selectedEventId]);

  return (
    <div className="container mt-5">
      <h2 className="mb-4">Student Registrations</h2>

      <div className="mb-4">
        <label className="form-label">Select event</label>
        <select
          className="form-select"
          value={selectedEventId}
          onChange={(e) => setSelectedEventId(e.target.value)}
        >
          {events.map((event) => (
            <option key={event.id} value={event.id}>
              {event.title}
            </option>
          ))}
        </select>
      </div>

      {loadingEvents ? (
        <div className="card p-4 text-center">Loading events...</div>
      ) : (
        <div className="row g-4">
          <div className="col-md-4">
            <div className="card shadow-sm">
              <img
                src={resolveEventImageUrl(events.find((evt) => String(evt.id) === String(selectedEventId))?.image, events.find((evt) => String(evt.id) === String(selectedEventId))?.title)}
                className="card-img-top"
                alt="selected event"
              />
              <div className="card-body">
                <h5 className="card-title">
                  {events.find((evt) => String(evt.id) === String(selectedEventId))?.title || "Event details"}
                </h5>
                <p className="card-text text-muted">
                  {events.find((evt) => String(evt.id) === String(selectedEventId))?.description || "Choose an event to view registrations."}
                </p>
              </div>
            </div>
          </div>

          <div className="col-md-8">
            <div className="card shadow-sm p-3">
              <h5>Registered students</h5>
              {loadingRegistrations ? (
                <p>Loading registrations...</p>
              ) : registrations.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Student ID</th>
                        <th>Registered At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {registrations.map((reg) => (
                        <tr key={reg.registration_id}>
                          <td>{`${reg.first_name || ""} ${reg.last_name || ""}`.trim() || "N/A"}</td>
                          <td>{reg.email}</td>
                          <td>{reg.student_number || "N/A"}</td>
                          <td>{new Date(reg.registered_at).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p>No students have registered for this event yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StaffRegistrations;
