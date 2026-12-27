import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getAllUsers } from "../../../api/user";
import { useAuthContext } from "../../auth/hooks/useAuthContext";
import { userKeys } from "./userKeys";

export const useUsers = (params) => {
  const { access_token } = useAuthContext();

  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => getAllUsers({ params, token: access_token }),
    placeholderData: keepPreviousData,
  });
};
