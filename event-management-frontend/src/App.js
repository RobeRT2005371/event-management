import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import StaffVerify from "./pages/StaffVerify";
import ForgotPassword from "./pages/ForgotPassword";
import StaffProfile from "./pages/StaffProfile";
import StaffRegistrations from "./pages/StaffRegistrations";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import EventForm from "./pages/EventForm";
import Profile from "./pages/Profile";
import StaffLogin from "./pages/StaffLogin";
import Register from "./pages/Register";
import Notifications from "./pages/Notifications";
import NotificationSender from "./pages/NotificationSender";
import Verify from "./pages/Verify";
import NotFound from "./pages/NotFound";
import StaffSignup from "./pages/StaffSignup";

const api = axios.create({
  baseURL: "http://localhost:5000", // or whatever port your backend runs on
});


function App() {
  return (
    <Router>
      <div className="app-layout">
        <Navbar />

        <main className="content-area">
          <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/staff-login" element={<StaffLogin />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/notifications" element={<ProtectedRoute element={<Notifications />} />} />
            <Route path="/notifications/new" element={<ProtectedRoute element={<NotificationSender />} />} />
            <Route path="/verify" element={<Verify />} />
            <Route path="/event/new" element={<ProtectedRoute element={<EventForm />} />} />
            <Route path="/profile" element={<ProtectedRoute element={<Profile />} />} />
            <Route path="/register/:id" element={<ProtectedRoute element={<Register />} />} />
            <Route path="/staff-signup" element={<StaffSignup />} />
            <Route path="/staff-registrations" element={<ProtectedRoute element={<StaffRegistrations />} allowedRoles={["staff", "admin"]} />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/staff-profile" element={<ProtectedRoute element={<StaffProfile />} allowedRoles={["staff", "admin"]} />} />
            <Route path="/staff-verify" element={<StaffVerify />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}

export default App;
