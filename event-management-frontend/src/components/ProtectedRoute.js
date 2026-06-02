import { Navigate } from "react-router-dom";

function ProtectedRoute({ element, allowedRoles }) {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
    if (!allowedRoles.includes(currentUser.role)) {
      return <Navigate to="/login" replace />;
    }
  }

  return element;
}

export default ProtectedRoute;
