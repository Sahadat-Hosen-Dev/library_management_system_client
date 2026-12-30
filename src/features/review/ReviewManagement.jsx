import { useState } from "react";
import { Box, Typography } from "@mui/material";
import LoadingUi from "../../components/shared/LoadingUi";
import { useReviews } from "./hooks/useReviewQueries";
import TextField from "../../components/ui/TextField";
import ReviewLists from "./components/ReviewLists";
import ReviewCreateFrom from "./components/ReviewCreateFrom";
import PaginationControlled from "../../components/shared/PaginationControlled";

export const ReviewManagement = ({ id }) => {
  const [pageCount, setPageCount] = useState(1);

  const { data, isPending, isError, error } = useReviews(id, {
    page: pageCount,
    limit: 10,
  });

  // The API answers 404 when there are no reviews, which is not a failure
  const noReviews = isError && error?.response?.status === 404;

  // Step back a page when the only review on it has been deleted
  if (noReviews && pageCount > 1) {
    setPageCount(pageCount - 1);
  }

  if (!id) return <LoadingUi></LoadingUi>;

  // after a 404 any earlier data is out of date
  const reviews = noReviews ? [] : data?.data || [];
  const pagination = noReviews ? undefined : data?.pagination;

  const handleChange = (event, value) => {
    const numberValue = Number(value);
    setPageCount(numberValue);
  };

  return (
    <Box component="section" sx={{ mt: 6, mb: 10, px: 2, maxWidth: 800, mx: "auto" }}>
      <TextField variant="h4" sx={{ textAlign: "center", fontWeight: "bold" }}>
        Reviews
      </TextField>
      {pagination?.totalItems !== undefined && (
        <Typography align="center" color="text.secondary">
          {pagination.totalItems} {Number(pagination.totalItems) === 1 ? "review" : "reviews"}
        </Typography>
      )}
      <Box sx={{ my: 3 }}>
        <ReviewCreateFrom id={id}></ReviewCreateFrom>
      </Box>
      <ReviewLists
        reviews={reviews}
        isLoading={isPending}
        error={isError && !data && !noReviews}
      ></ReviewLists>
      {pagination?.totalPage > 1 && (
        <Box sx={{ mt: 5 }}>
          <PaginationControlled
            sx={{ justifyContent: "center" }}
            handleChange={handleChange}
            page={Number(pagination.page)}
            count={pagination.totalPage}
          ></PaginationControlled>
        </Box>
      )}
    </Box>
  );
};
