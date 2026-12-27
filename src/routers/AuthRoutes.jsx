import { Route } from "react-router";
import { Register } from "../features/auth/Register";
import { Login } from "../features/auth/Login";
import GuestOnly from "../privateRoutes/GuestOnly";

const AuthRoutes = () => {
  return (
    <Route element={<GuestOnly />}>
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
    </Route>
  );
};

export default AuthRoutes;
