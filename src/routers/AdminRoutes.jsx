import { Navigate, Route } from "react-router";
import { AdminBookManagement } from "../features/book/AdminBookManagement";
import { BookIssuesManagementAdmin } from "../features/bookIssue/BookIssuesManagementAdmin";
import { UserManagement } from "../features/user";

// The role guard is on the /admin route in App.jsx
const AdminRoutes = () => {
  return (
    <>
      <Route index element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<UserManagement />} />
      <Route path="book_management" element={<AdminBookManagement />} />
      <Route path="book_issues" element={<BookIssuesManagementAdmin />} />
    </>
  );
};

export default AdminRoutes;
