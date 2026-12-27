import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getReviewById } from "../../../api/reviewApi";
import { reviewKeys } from "./reviewKeys";

export const useReviews = (bookId, params) =>
  useQuery({
    queryKey: reviewKeys.list(bookId, params),
    queryFn: () => getReviewById({ id: bookId, ...params }),
    placeholderData: keepPreviousData,
    enabled: Boolean(bookId),
  });
