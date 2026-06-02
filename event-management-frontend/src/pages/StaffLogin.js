import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { toast } from "react-toastify";

function StaffLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      
      // Check if user is staff/admin
      if (res.data.user.role !== "staff" && res.data.user.role !== "admin") {
        toast.error("Only staff members can login here");
        return;
      }

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      toast.success("Staff login successful!");
      navigate("/dashboard");
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.message;
      if (status === 403) {
        sessionStorage.setItem("pendingVerifyEmail", email);
        toast.info(msg || "Please verify your account before logging in.");
        navigate("/staff-verify");
      } else {
        toast.error(msg || "Staff login failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="staff-login-container">
      <h2 className="mb-4 fw-bold">Staff Login</h2>

      <form onSubmit={handleSubmit} className="staff-login-form">
        <div className="form-group mb-3">
          <label>Email</label>
          <input
            type="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group mb-3">
          <label>Password</label>
          <input
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn btn-dark w-100" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}

export default StaffLogin;
