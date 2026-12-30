import { Link, useParams } from "react-router";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { format, parseISO } from "date-fns";
import { useBookIssue } from "./hooks/useBookIssueQueries";
import LoadingUi from "../../components/shared/LoadingUi";
import ShowError from "../../components/shared/ShowError";
import StatusChip from "./components/StatusChip";

export const BookIssueSuccess = () => {
  const { id } = useParams();
  const { data: bookIssue, isPending, isError } = useBookIssue(id);

  if (isPending) return <LoadingUi />;
  if (isError && !bookIssue) return <ShowError />;

  const book = bookIssue?.data?.book;
  const issuedAt = bookIssue?.data?.createdAt;

  return (
    <Box sx={{ pt: 12, pb: 6, px: 2, maxWidth: 640, mx: "auto" }}>
      <Paper elevation={3} sx={{ p: { xs: 3, sm: 5 }, borderRadius: 4, textAlign: "center" }}>
        <CheckCircleIcon color="success" sx={{ fontSize: 72 }} />
        <Typography variant="h5" component="h1" sx={{ fontWeight: "bold", mt: 1 }}>
          Thank you for issuing a new book!
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Reading opens the door to knowledge, imagination, and personal growth.
        </Typography>

        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: "center",
            gap: 3,
            mt: 3,
            p: 3,
            borderRadius: 3,
            bgcolor: "#eef8f9",
            textAlign: "left",
          }}
        >
          <Box
            component="img"
            src={book?.image}
            alt={book?.name}
            sx={{ width: 120, height: 170, objectFit: "contain", borderRadius: 1 }}
          />
          <Stack spacing={1}>
            <Typography>
              <strong>Book Name:</strong> {book?.name}
            </Typography>
            <Typography>
              <strong>Author Name:</strong> {book?.authorName}
            </Typography>
            <Typography>
              <strong>Issue Date:</strong> {issuedAt ? format(parseISO(issuedAt), "M-d-yyyy") : "N/A"}
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <strong>Status:</strong>
              <StatusChip status={bookIssue?.data?.status} />
            </Box>
          </Stack>
        </Box>

        <Typography variant="body2" sx={{ mt: 3 }}>
          After receiving this book, you must return it within <strong>30 days</strong>.
        </Typography>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="center" sx={{ mt: 3 }}>
          <Button component={Link} to="/bookIssues" variant="contained">
            My issued books
          </Button>
          <Button component={Link} to="/" variant="outlined">
            Back to books
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
};

BookIssueSuccess.displayName = "BookIssueSuccess";
