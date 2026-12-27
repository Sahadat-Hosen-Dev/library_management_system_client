import { Navigate, Outlet, useLocation } from "react-router";
import { useAuthContext } from "../features/auth/hooks/useAuthContext";
import { homeFor } from "./homeFor";

// Login and register: once logged in, go back to the page asked for, or home
const GuestOnly = () => {
  const { access_token, user } = useAuthContext();
  const location = useLocation();

  if (!access_token) return <Outlet />;

  const from = location.state?.from?.pathname;
  // Only return to a page that belongs to this role
  const canReturn =
    from && from.startsWith("/admin") === (user?.role === "admin");

  return <Navigate to={canReturn ? from : homeFor(user)} replace />;
};

export default GuestOnly;
