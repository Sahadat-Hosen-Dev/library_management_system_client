import { Navigate, Outlet } from "react-router";
import { useAuthContext } from "../features/auth/hooks/useAuthContext";
import { homeFor } from "./homeFor";

// Public pages: open to visitors and users, admins only use the dashboard
const NoAdmin = ({ children }) => {
  const { access_token, user } = useAuthContext();

  if (access_token && user?.role === "admin") {
    return <Navigate to={homeFor(user)} replace />;
  }

  return children ?? <Outlet />;
};

export default NoAdmin;
