import { createReview, updateReview, deleteReview } from "../../../api/reviewApi";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { reviewKeys } from "./reviewKeys";

export const useCreateReview = () =>
  useApiMutation(createReview, {
    success: "Review added",
    failure: "Could not add review",
    invalidate: [reviewKeys.all],
  });

export const useUpdateReview = () =>
  useApiMutation(updateReview, {
    success: "Review updated",
    failure: "Could not update review",
    invalidate: [reviewKeys.all],
  });

export const useDeleteReview = () =>
  useApiMutation(deleteReview, {
    success: "Review deleted",
    failure: "Could not delete review",
    invalidate: [reviewKeys.all],
  });
