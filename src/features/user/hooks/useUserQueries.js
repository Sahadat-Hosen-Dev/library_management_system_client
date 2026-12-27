import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getAllUsers } from "../../../api/user";
import { userKeys } from "./userKeys";

export const useUsers = (params) =>
  useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => getAllUsers({ params }),
    placeholderData: keepPreviousData,
  });
