import { Route, Routes } from "react-router";
import MainLayout from "../layouts/MainLayout";
import AdminLayout from "../layouts/AdminLayout";
import AuthRoutes from "../routers/AuthRoutes";
import UserRoutes from "../routers/UserRoutes";
import AdminRoutes from "../routers/AdminRoutes";
import RequireRole from "../privateRoutes/RequireRole";
import NoAdmin from "../privateRoutes/NoAdmin";

const App = () => {
  return (
    <Routes>
      {/* visitor and user routes */}
      <Route element={<MainLayout />}>
        {AuthRoutes()}
        {UserRoutes()}
      </Route>

      {/* admin routes */}
      <Route
        path="/admin"
        element={
          <RequireRole role="admin">
            <AdminLayout />
          </RequireRole>
        }
      >
        {AdminRoutes()}
      </Route>

      <Route
        path="*"
        element={
          <NoAdmin>
            <h2>404 - Not Found</h2>
          </NoAdmin>
        }
      />
    </Routes>
  );
};

export default App;
