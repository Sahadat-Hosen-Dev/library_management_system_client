import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  getAllBookIssues,
  getBookIssuesByUserId,
  getSingleBookIssue,
} from "../../../api/bookIssueApi";
import { useAuthContext } from "../../auth/hooks/useAuthContext";
import { bookIssueKeys } from "./bookIssueKeys";

export const useAllBookIssues = (params) => {
  const { access_token } = useAuthContext();

  return useQuery({
    queryKey: bookIssueKeys.list(params),
    queryFn: () => getAllBookIssues({ params, token: access_token }),
    placeholderData: keepPreviousData,
  });
};

export const useMyBookIssues = (params) => {
  const { access_token, user } = useAuthContext();

  return useQuery({
    queryKey: bookIssueKeys.mine(user?._id, params),
    queryFn: () =>
      getBookIssuesByUserId({ params, token: access_token, id: user?._id }),
    placeholderData: keepPreviousData,
    enabled: Boolean(user?._id),
  });
};

export const useBookIssue = (id) => {
  const { access_token, user } = useAuthContext();

  return useQuery({
    queryKey: bookIssueKeys.detail(user?._id, id),
    queryFn: () => getSingleBookIssue({ id, token: access_token }),
    enabled: Boolean(id),
  });
};
