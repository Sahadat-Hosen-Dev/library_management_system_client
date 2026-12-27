import { Navigate, Outlet, useLocation } from "react-router";
import { useAuthContext } from "../features/auth/hooks/useAuthContext";
import { homeFor } from "./homeFor";

// Visitors go to login, a logged-in user with another role goes to their own home
const RequireRole = ({ role, children }) => {
  const { access_token, user } = useAuthContext();
  const location = useLocation();

  if (!access_token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user?.role !== role) {
    return <Navigate to={homeFor(user)} replace />;
  }

  return children ?? <Outlet />;
};

export default RequireRole;
