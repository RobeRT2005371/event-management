import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaUserCircle, FaBars, FaTimes } from "react-icons/fa";
import { FaBell } from "react-icons/fa";

import api from "../services/api";
import socketService from "../services/socket";



function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const toggleMenu = () => setMenuOpen(!menuOpen);


  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const toggleTheme = () => {
    setDarkMode(!darkMode);
    document.body.classList.toggle("dark-mode");
  };

  const isLoggedIn = localStorage.getItem("token");
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const canSendNotifications = currentUser?.role === "admin" || currentUser?.role === "staff";
  const [unreadCount, setUnreadCount] = useState(0);
  const [registrationCount, setRegistrationCount] = useState(0);
  const [pulse, setPulse] = useState(false);
useEffect(() => {
  const socket = socketService.connectSocket(localStorage.getItem("token"));
  socketService.identify(localStorage.getItem("userId"));

  socket.on("notification", (data) => {
    console.log("🔔 Notification:", data);
  });
}, []);

  useEffect(() => {
    let mounted = true;
    const fetchUnread = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const res = await api.get('/notifications', config);
        if (!mounted) return;
        const unread = (res.data || []).filter(n => !n.read).length;
        setUnreadCount(unread);
      } catch (err) {
        // ignore
      }
    };
    fetchUnread();

    // connect socket to update unread count in real-time
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (token) {
      const s = socketService.connectSocket(token);
      try { socketService.identify(user?.id); } catch (e) {}
      const onNew = (payload) => {
        setUnreadCount(c => c + 1);
        setPulse(true);
        setTimeout(() => setPulse(false), 1200);
      };
      s.on('notification', onNew);
      s.on('notification_all', onNew);

      if (user?.role === 'staff' || user?.role === 'admin') {
        const fetchRegistrationCount = async () => {
          try {
            const res = await api.get('/register/summary', { headers: { Authorization: `Bearer ${token}` } });
            const count = (res.data || []).reduce((sum, item) => sum + Number(item.registrations || 0), 0);
            setRegistrationCount(count);
          } catch (err) {
            console.error('Failed to load registration count', err);
          }
        };
        fetchRegistrationCount();
      }

      return () => {
        mounted = false;
        s.off('notification', onNew);
        s.off('notification_all', onNew);
      };
    }
    return () => { mounted = false; };
  }, []);

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4 py-3 shadow-sm">

      {/* LOGO + NAME (ONLY ONE) */}
      <Link className="navbar-brand fw-bold fs-3 d-flex align-items-center" to="/">
        <img
          src="https://cdn-icons-png.flaticon.com/512/1828/1828884.png"
          alt="logo"
          width="35"
          height="35"
          className="me-2"
        />
        UniEvents Hub
      </Link>

      {/* MOBILE MENU BUTTON */}
      <button className="navbar-toggler border-0" type="button" onClick={toggleMenu}>
        {menuOpen ? <FaTimes size={28} color="white" /> : <FaBars size={28} color="white" />}
      </button>

      {/* NAV LINKS */}
      <div className={`collapse navbar-collapse ${menuOpen ? "show" : ""}`}>
        <ul className="navbar-nav ms-auto d-flex align-items-center gap-4">

          {/* DROPDOWN MENU */}
          <li
            className="nav-item dropdown"
            onMouseEnter={() => setDropdownOpen(true)}
            onMouseLeave={() => setDropdownOpen(false)}
          >
            <span className="nav-link dropdown-toggle text-white fs-5" role="button">
              Menu
            </span>

            {dropdownOpen && (
              <ul className="dropdown-menu show mt-2">
                <li><Link className="dropdown-item" to="/login">Login</Link></li>
                <li><Link className="dropdown-item" to="/staff-login">Staff Login</Link></li>
                <li><Link className="dropdown-item" to="/signup">Signup</Link></li>
                <li><Link className="dropdown-item" to="/dashboard">Dashboard</Link></li>
                <li><Link className="dropdown-item" to="/staff-signup">Staff Signup</Link></li>

                  <li>
                    <Link className="dropdown-item d-flex justify-content-between align-items-center" to="/notifications">
                      <span>Notifications</span>
                      <span className={`badge bg-danger ms-2 ${pulse ? 'blink' : ''}`} style={{ minWidth: 24 }}>{unreadCount > 0 ? unreadCount : ''}</span>
                    </Link>
                  </li>
                {canSendNotifications && (
                  <li><Link className="dropdown-item" to="/notifications/new">Send Notification</Link></li>
                )}
                {currentUser?.role === "staff" || currentUser?.role === "admin" ? (
                  <li>
                    <Link className="dropdown-item d-flex justify-content-between align-items-center" to="/staff-registrations">
                      <span>Student Registrations</span>
                      {registrationCount > 0 && (
                        <span className="badge bg-info text-dark ms-2">{registrationCount}</span>
                      )}
                    </Link>
                  </li>
                ) : null}
                <li><hr className="dropdown-divider" /></li>

                <li>
                  <button className="dropdown-item text-danger" onClick={logout}>
                    Logout
                  </button>
                </li>
              </ul>
            )}
          </li>


         {isLoggedIn && (
  <li className="nav-item">
    {currentUser.role === "staff" ? (
      <Link to="/staff-profile" className="nav-link text-white">
        <FaUserCircle size={32} />
        <span className="ms-2">Staff Profile</span>
      </Link>
    ) : (
      <Link to="/profile" className="nav-link text-white">
        <FaUserCircle size={32} />
        <span className="ms-2">Student Profile</span>
      </Link>
    )}
  </li>
)}



          {/* DARK/LIGHT MODE BUTTON */}
          <li className="nav-item">
            <button className="btn btn-outline-light" onClick={toggleTheme}>
              {darkMode ? "Light Mode" : "Dark Mode"}
            </button>
          </li>
        </ul>
      </div>

      {/* HOVER EFFECTS */}
      <style>
        {`
          .nav-link:hover {
            color: #0d6efd !important;
            transition: 0.3s;
          }
          .dropdown-item:hover {
            background-color: #0d6efd;
            color: white;
          }
          .badge.blink {
            animation: pulse 1.1s ease-in-out;
          }
          @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.25); }
            100% { transform: scale(1); }
          }
        `}
      </style>
    </nav>
  );
}

export default Navbar;
