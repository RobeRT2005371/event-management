import { useState } from "react";
import api from "../services/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

function StaffSignup() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "staff"
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      const res = await api.post("/auth/register", form);
      sessionStorage.setItem("pendingVerifyEmail", form.email);
      const verificationCode = res.data?.verificationCode;
      if (verificationCode) {
        sessionStorage.setItem("verificationCode", verificationCode);
        toast.success("Staff account created. Enter the verification code to continue.");
        navigate("/staff-verify");
      } else {
        toast.success("Staff account created. Check your email for the verification code.");
        navigate("/staff-verify");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create staff account");
      console.error(err);
    }
  };

  return (
    <div className="container mt-5">
      <h2 className="text-center mb-4">Staff Signup</h2>

      <form className="card p-4 shadow" onSubmit={handleSubmit}>
        <input
          type="text"
          name="firstName"
          placeholder="First Name"
          className="form-control mb-3"
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="lastName"
          placeholder="Last Name"
          className="form-control mb-3"
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          className="form-control mb-3"
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          className="form-control mb-3"
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          className="form-control mb-3"
          onChange={handleChange}
          required
        />

        <button className="btn btn-success w-100">Signup</button>
      </form>
    </div>
  );
}

export default StaffSignup;
