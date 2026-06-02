import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function StaffProfile() {
  const [staff, setStaff] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (!user || user.role !== "staff") {
      // redirect if not staff
      navigate("/login");
    } else {
      setStaff(user);
    }
  }, [navigate]);

  if (!staff) {
    return <div className="container mt-5">Loading staff profile...</div>;
  }

  return (
    <div className="container mt-5">
      <h2 className="text-center mb-4">Staff Profile</h2>
      <div className="card p-4 shadow">
        <p><strong>First Name:</strong> {staff.firstName}</p>
        <p><strong>Last Name:</strong> {staff.lastName}</p>
        <p><strong>Email:</strong> {staff.email}</p>
        <p><strong>Role:</strong> {staff.role}</p>
      </div>
    </div>
  );
}

export default StaffProfile;
