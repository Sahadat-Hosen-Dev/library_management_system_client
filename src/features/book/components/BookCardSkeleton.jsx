import { Box, Card, CardContent, Skeleton } from "@mui/material";
import { bookGrid } from "./bookGrid";

const BookCardSkeleton = ({ count = 8 }) => (
  <Box role="status" aria-label="Loading books" sx={bookGrid}>
    {Array.from({ length: count }, (_, index) => (
      <Card key={index} sx={{ borderRadius: 3 }}>
        <Skeleton variant="rectangular" height={280} />
        <CardContent>
          <Skeleton sx={{ fontSize: "1.5rem" }} />
          <Skeleton width="60%" />
          <Skeleton variant="rounded" height={36} sx={{ mt: 2 }} />
        </CardContent>
      </Card>
    ))}
  </Box>
);

export default BookCardSkeleton;
