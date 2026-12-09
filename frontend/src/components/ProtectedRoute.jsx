import { Navigate } from "react-router-dom";
import { getToken, getUser, homeFor } from "../utils/auth";

// role: optional "worker" | "contractor". Wrong role goes to that user's own home.
export default function ProtectedRoute({ children, role, allowIncomplete = false }) {
  const user = getUser();
  if (!getToken() || !user) return <Navigate to="/login" replace />;
  if (!allowIncomplete && !user.profileComplete) return <Navigate to="/profile-setup" replace />;
  if (role && user.role !== role) return <Navigate to={homeFor(user)} replace />;
  return children;
}
