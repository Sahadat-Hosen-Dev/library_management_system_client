import { Route } from "react-router";
import { BookDetails } from "../features/book/BookDetails";
import { BookIssueFrom, BookIssueSuccess } from "../features/bookIssue";
import { BookIssues } from "../features/bookIssue/BookIssues";
import { ProfileManagement } from "../features/profile/ProfileManagement";
import Home from "../features/home/Home";
import NoAdmin from "../privateRoutes/NoAdmin";
import RequireRole from "../privateRoutes/RequireRole";

const UserRoutes = () => {
  return (
    <>
      <Route element={<NoAdmin />}>
        <Route path="/" element={<Home />} />
        <Route path="/bookDetails/:id" element={<BookDetails />} />
      </Route>

      <Route element={<RequireRole role="user" />}>
        <Route path="/bookIssueFrom/:id" element={<BookIssueFrom />} />
        <Route path="/bookIssueSuccess/:id" element={<BookIssueSuccess />} />
        <Route path="/bookIssues" element={<BookIssues />} />
        <Route path="/profile" element={<ProfileManagement />} />
      </Route>
    </>
  );
};

export default UserRoutes;
