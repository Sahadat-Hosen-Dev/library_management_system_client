import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  getAllBookIssues,
  getBookIssuesByUserId,
  getSingleBookIssue,
} from "../../../api/bookIssueApi";
import { useAuthContext } from "../../auth/hooks/useAuthContext";
import { bookIssueKeys } from "./bookIssueKeys";

export const useAllBookIssues = (params) => {
  return useQuery({
    queryKey: bookIssueKeys.list(params),
    queryFn: () => getAllBookIssues({ params }),
    placeholderData: keepPreviousData,
  });
};

export const useMyBookIssues = (params) => {
  const { user } = useAuthContext();

  return useQuery({
    queryKey: bookIssueKeys.mine(user?._id, params),
    queryFn: () => getBookIssuesByUserId({ params, id: user?._id }),
    placeholderData: keepPreviousData,
    enabled: Boolean(user?._id),
  });
};

export const useBookIssue = (id) => {
  const { user } = useAuthContext();

  return useQuery({
    queryKey: bookIssueKeys.detail(user?._id, id),
    queryFn: () => getSingleBookIssue({ id }),
    enabled: Boolean(id),
  });
};
