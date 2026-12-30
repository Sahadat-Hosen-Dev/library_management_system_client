import { Link, useLocation, useNavigate, useParams } from "react-router";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import { useBook } from "../book/hooks/useBookQueries";
import { useCreateBookIssue } from "./hooks/useBookIssueMutations";
import { useAuthContext } from "../auth/hooks/useAuthContext";
import LoadingUi from "../../components/shared/LoadingUi";
import ShowError from "../../components/shared/ShowError";

export const BookIssueFrom = () => {
  const { id } = useParams();
  const { data, isPending: isLoading, isError } = useBook(id);
  const { access_token, user } = useAuthContext();
  const { mutate: createBookIssue, isPending } = useCreateBookIssue();
  const navigate = useNavigate();
  const location = useLocation();

  if (isLoading) return <LoadingUi />;
  if (isError && !data) return <ShowError />;

  const book = data?.data;
  const outOfStock = book?.inStock <= 0;

  const handleClick = () => {
    if (!access_token) {
      navigate("/login", { state: { from: location }, replace: true });
      return;
    }

    createBookIssue(
      { bookId: id },
      { onSuccess: (res) => navigate(`/bookIssueSuccess/${res.data._id}`) },
    );
  };

  return (
    <Box sx={{ pt: 12, pb: 6, px: 2, maxWidth: 900, mx: "auto" }}>
      <Typography variant="h4" component="h1" align="center" sx={{ fontWeight: "bold", mb: 3 }}>
        Confirm your request
      </Typography>

      <Paper
        elevation={3}
        sx={{
          borderRadius: 4,
          overflow: "hidden",
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "minmax(0, 2fr) minmax(0, 3fr)" },
        }}
      >
        <Box
          sx={{
            p: 4,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            background: "linear-gradient(160deg, #a6e4e7 0%, #ebcbae 100%)",
          }}
        >
          <Box
            component="img"
            src={book?.image}
            alt={book?.name}
            sx={{ width: "100%", maxWidth: 240, maxHeight: 340, objectFit: "contain", borderRadius: 2 }}
          />
        </Box>

        <Box sx={{ p: { xs: 3, md: 5 } }}>
          <Stack spacing={1.5}>
            <Typography variant="h6">
              <strong>Book Name:</strong> {book?.name}
            </Typography>
            <Typography>
              <strong>Author Name:</strong> {book?.authorName}
            </Typography>
            <Typography>
              <strong>Applicant: </strong>
              {user?.username ?? "N/A"}
            </Typography>
          </Stack>

          <Box sx={{ display: "flex", gap: 1.5, mt: 3, p: 2, borderRadius: 2, bgcolor: "#eef8f9" }}>
            <EventAvailableIcon color="primary" />
            <Typography variant="body2">
              Return the book within <strong>30 days</strong> of receiving it.
            </Typography>
          </Box>

          {outOfStock && (
            <Typography color="error" sx={{ mt: 2 }}>
              All copies are borrowed right now.
            </Typography>
          )}

          <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
            <Button onClick={handleClick} disabled={isPending || outOfStock} variant="contained" size="large" fullWidth>
              Confirm
            </Button>
            <Button component={Link} to={`/bookDetails/${id}`} variant="outlined" size="large" fullWidth>
              Cancel
            </Button>
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
};

BookIssueFrom.displayName = "BookIssueFrom";
