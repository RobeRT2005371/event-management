import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";

function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registrations, setRegistrations] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
    fetchRegistrations();
    setLoading(false);
  }, [navigate]);

  const fetchRegistrations = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await api.get("/register", config);
      setRegistrations(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div className="container mt-4"><p>Loading...</p></div>;
  }

  if (!user) {
    return <div className="container mt-4"><p>No user data found.</p></div>;
  }

  return (
    <div className="container mt-4">
      <h2>Your Profile</h2>
      <div className="card p-4">
        <p><strong>Name:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Role:</strong> {user.role || "Student"}</p>
        <button className="btn btn-secondary" onClick={() => {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          toast.success("Logged out successfully");
          navigate("/login");
        }}>
          Logout
        </button>
      </div>
      <div className="mt-4">
        <h3>Your Registrations</h3>
        {registrations.length === 0 ? (
          <p>No registrations yet.</p>
        ) : (
          <ul className="list-group">
            {registrations.map(r => (
              <li key={r.id} className="list-group-item">
                <strong>{r.title}</strong> — {new Date(r.date).toLocaleDateString()} ({r.location})
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Profile;
