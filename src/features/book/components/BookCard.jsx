import { Box, Card, CardContent, Typography, CardMedia, Button, Chip, Stack } from "@mui/material";
import { Link } from "react-router";
import { toast } from "react-toastify";

const BookCard = ({ book }) => {
  const { name, authorName, image, inStock } = book;
  const available = inStock > 0;

  return (
    <Card
      sx={{
        borderRadius: 3,
        boxShadow: 2,
        display: "flex",
        flexDirection: "column",
        transition: "transform .2s, box-shadow .2s",
        "& img": { transition: "transform .3s" },
        "&:hover": { transform: "translateY(-6px)", boxShadow: 8 },
        "&:hover img": { transform: "scale(1.06)" },
        "@media (prefers-reduced-motion: reduce)": {
          "&, & img": { transition: "none" },
          "&:hover, &:hover img": { transform: "none" },
        },
      }}
    >
      <Box sx={{ position: "relative", overflow: "hidden", bgcolor: "#eef8f9" }}>
        <CardMedia
          component="img"
          image={image}
          alt={name}
          loading="lazy"
          sx={{ height: 280, objectFit: "contain", p: 1 }}
        />
        <Chip
          label={available ? `${inStock} available` : "Out of stock"}
          color={available ? "success" : "error"}
          size="small"
          sx={{ position: "absolute", top: 12, right: 12 }}
        />
      </Box>

      <CardContent sx={{ flexGrow: 1 }}>
        <Typography
          variant="h6"
          component="h3"
          title={name}
          sx={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {name}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          by {authorName}
        </Typography>
      </CardContent>

      <Stack direction="row" spacing={1} sx={{ px: 2, pb: 2 }}>
        {available ? (
          <Button component={Link} to={`/bookIssueFrom/${book._id}`} variant="contained" size="small" fullWidth>
            Book Issue
          </Button>
        ) : (
          <Button
            onClick={() => toast.error("Out of Stock!")}
            sx={{ bgcolor: "#bdbdbd" }}
            variant="contained"
            size="small"
            fullWidth
          >
            Book Issue
          </Button>
        )}
        <Button component={Link} to={`/bookDetails/${book._id}`} variant="outlined" size="small" fullWidth>
          Details
        </Button>
      </Stack>
    </Card>
  );
};

export default BookCard;
