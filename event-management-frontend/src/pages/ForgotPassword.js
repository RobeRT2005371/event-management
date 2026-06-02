import { useState } from "react";
import api from "../services/api";
import { toast } from "react-toastify";

function ForgotPassword() {
  const [email, setEmail] = useState("");

  const sendResetCode = async () => {
    try {
      await api.post("/auth/forgot-password", { email });
      toast.success("Reset code sent to email");
    } catch {
      toast.error("Invalid email or failed to send reset code");
    }
  };

  return (
    <div className="container mt-5">
      <h2 className="text-center mb-4">Forgot Password</h2>
      <div className="card p-4 shadow">
        <input
          type="email"
          placeholder="Enter your Gmail"
          className="form-control mb-3"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button className="btn btn-warning w-100" onClick={sendResetCode}>
          Send Reset Code
        </button>
      </div>
    </div>
  );
}

export default ForgotPassword;
