import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { toast } from "react-toastify";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }
    
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      toast.success("Login successful!");
      navigate("/dashboard");
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.message;
      if (status === 403) {
        // Unverified account: save pending email and redirect to verify
        sessionStorage.setItem("pendingVerifyEmail", email);
        toast.info(msg || "Please verify your account");
        navigate("/verify");
      } else {
        toast.error(msg || "Login failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="container mt-4">
        <h2>Login</h2>
        <form onSubmit={handleLogin}>
          <input type="email" className="form-control mb-2"
            placeholder="Email" value={email}
            onChange={(e) => setEmail(e.target.value)}
            required />

          <input type="password" className="form-control mb-2"
            placeholder="Password" value={password}
            onChange={(e) => setPassword(e.target.value)}
            required />

          <button className="btn btn-primary" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
