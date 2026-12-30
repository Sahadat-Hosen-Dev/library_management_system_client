import { Box, Button, Chip, Paper, Typography } from "@mui/material";
import { Link } from "react-router";
import Summary from "./Summary";

const BookSection = ({ book }) => {
  const inStock = book?.inStock ?? 0;
  const available = inStock > 0;

  return (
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
          p: { xs: 3, md: 5 },
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
          background: "linear-gradient(160deg, #a6e4e7 0%, #ebcbae 100%)",
        }}
      >
        <Box
          component="img"
          src={book?.image}
          alt={book?.name}
          sx={{
            width: "100%",
            maxWidth: 320,
            maxHeight: 450,
            objectFit: "contain",
            borderRadius: 2,
          }}
        />
      </Box>

      <Box sx={{ p: { xs: 3, md: 5 } }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: "bold" }}>
          {book?.name || "Unknown Title"}
        </Typography>
        <Typography variant="h6" component="p" color="text.secondary">
          by {book?.authorName || "Unknown Author"}
        </Typography>

        <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
          <Chip
            label={available ? `${inStock} available` : "Out of stock"}
            color={available ? "success" : "error"}
          />
          {book?.status && (
            <Chip label={`Status: ${book.status}`} variant="outlined" />
          )}
        </Box>

        <Box sx={{ mt: 3 }}>
          {available ? (
            <Button
              component={Link}
              to={`/bookIssueFrom/${book._id}`}
              variant="contained"
              size="large"
            >
              Book Issue
            </Button>
          ) : (
            <>
              <Button variant="contained" size="large" disabled>
                Book Issue
              </Button>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                All copies are borrowed right now.
              </Typography>
            </>
          )}
        </Box>
      </Box>
    </Paper>
  );
};

export default BookSection;
