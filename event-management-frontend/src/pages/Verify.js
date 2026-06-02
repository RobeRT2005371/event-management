import { useEffect, useState } from "react";
import api from "../services/api";
import { toast } from "react-toastify";
import { useNavigate, useLocation } from "react-router-dom";

function Verify({ title = "Enter Verification Code", pendingEmailKey = "pendingVerifyEmail", redirectPath = "/dashboard" }) {
  const [code, setCode] = useState(sessionStorage.getItem("verificationCode") || "");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const [pendingEmail] = useState(sessionStorage.getItem(pendingEmailKey) || "");
  const [resendLoading, setResendLoading] = useState(false);

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    try {
      setLoading(true);
      const res = await api.post("/auth/verify", { code });
      toast.success(res.data?.message || "Verified successfully");
      if (res.data?.token) {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(res.data.user || {}));
      }
      sessionStorage.removeItem("verificationCode");
      sessionStorage.removeItem(pendingEmailKey);
      navigate(redirectPath);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const maskEmail = (email) => {
    if (!email) return "";
    const [user, domain] = email.split("@");
    const maskedUser = user.length > 1 ? user[0] + "*".repeat(Math.min(3, user.length - 1)) : user;
    const parts = domain.split(".");
    const base = parts[0];
    const maskedBase = base.length > 1 ? base[0] + "*".repeat(Math.min(3, base.length - 1)) : base;
    return `${maskedUser}@${maskedBase}${parts.length > 1 ? "." + parts.slice(1).join(".") : ""}`;
  };

  const handleResend = async () => {
    if (!pendingEmail) {
      toast.error("No pending email to resend to");
      return;
    }
    try {
      setResendLoading(true);
      const res = await api.post("/auth/resend-code", { email: pendingEmail });
      if (res.data?.verificationCode) {
        setCode(res.data.verificationCode);
        sessionStorage.setItem("verificationCode", res.data.verificationCode);
        toast.success("Verification code generated (dev). Please enter it to continue.");
      } else {
        toast.success(res.data?.message || "Verification email sent");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to resend code");
    } finally {
      setResendLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const qcode = params.get("code");
    if (qcode) {
      setCode(qcode);
      setTimeout(() => handleSubmit(), 200);
    }
  }, [location.search]);

  return (
    <div className="container mt-5">
      <h2>{title}</h2>
      {pendingEmail && <p className="text-muted">A code was generated for {maskEmail(pendingEmail)}.</p>}
      <form onSubmit={handleSubmit} className="w-50">
        <div className="mb-3">
          <label className="form-label">Code</label>
          <input
            type="text"
            className="form-control"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter code"
            required
          />
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-primary" disabled={loading}>
            {loading ? "Verifying..." : "Verify"}
          </button>
          <button type="button" className="btn btn-link" onClick={handleResend} disabled={resendLoading}>
            {resendLoading ? "Resending..." : "Resend code"}
          </button>
        </div>
      </form>
      <p className="mt-3 small text-muted">
        If you didn't receive a code, check your email or contact support. For now use the code shown after signup.
      </p>
    </div>
  );
}

export default Verify;
