import { Box, Card, CardActionArea, Skeleton, Typography } from "@mui/material";
import PeopleIcon from "@mui/icons-material/People";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import AssignmentIcon from "@mui/icons-material/Assignment";
import HourglassTopIcon from "@mui/icons-material/HourglassTop";
import { Link } from "react-router";
import { useUsers } from "../hooks/useUserQueries";
import { useBooks } from "../../book/hooks/useBookQueries";
import { useAllBookIssues } from "../../bookIssue/hooks/useBookIssueQueries";

// one row is enough: only the total is read
const one = { page: 1, limit: 1 };

const total = ({ data, error }) => {
  // the API answers 404 when nothing matches
  if (error?.response?.status === 404) return 0;
  return data?.pagination?.totalItems ?? "—";
};

const StatCard = ({ label, query, to, icon, color }) => (
  <Card variant="outlined" sx={{ borderRadius: 3 }}>
    <CardActionArea component={Link} to={to} sx={{ p: 2, display: "flex", gap: 2, justifyContent: "flex-start" }}>
      <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: color, display: "flex" }}>{icon}</Box>
      <Box>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="h5" component="p" sx={{ fontWeight: "bold" }}>
          {query.isPending ? <Skeleton width={48} /> : total(query)}
        </Typography>
      </Box>
    </CardActionArea>
  </Card>
);

const DashboardStats = () => {
  const users = useUsers(one);
  const books = useBooks(one);
  const issues = useAllBookIssues(one);
  const pending = useAllBookIssues({ ...one, search: "pending" });

  return (
    <Box
      sx={{
        display: "grid",
        gap: 2,
        mb: 3,
        gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", lg: "repeat(4, 1fr)" },
      }}
    >
      <StatCard label="Total users" query={users} to="/admin/dashboard" icon={<PeopleIcon />} color="#e3f2fd" />
      <StatCard label="Total books" query={books} to="/admin/book_management" icon={<MenuBookIcon />} color="#e0f4f1" />
      <StatCard label="Book issues" query={issues} to="/admin/book_issues" icon={<AssignmentIcon />} color="#f3e5f5" />
      <StatCard label="Pending requests" query={pending} to="/admin/book_issues" icon={<HourglassTopIcon />} color="#fff3e0" />
    </Box>
  );
};

export default DashboardStats;
