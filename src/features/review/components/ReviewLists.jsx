import { Stack } from "@mui/material";
import NoData from "../../../components/shared/NoData";
import LoadingUi from "../../../components/shared/LoadingUi";
import ShowError from "../../../components/shared/ShowError";
import ReviewListItem from "./ReviewListItem";

const ReviewLists = ({ reviews, isLoading, error }) => {
  if (isLoading) return <LoadingUi></LoadingUi>;

  if (error) return <ShowError message="Could not load reviews" />;

  if (reviews.length === 0) {
    return <NoData message="No reviews yet. Be the first!"></NoData>;
  }

  return (
    <Stack spacing={2}>
      {reviews.map((review) => (
        <ReviewListItem key={review._id} review={review}></ReviewListItem>
      ))}
    </Stack>
  );
};

export default ReviewLists;
