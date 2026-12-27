import { useQuery } from "@tanstack/react-query";
import { getUserProfile } from "../../../api/user";
import { useAuthContext } from "../../auth/hooks/useAuthContext";
import { profileKeys } from "./profileKeys";

export const useProfile = () => {
  const { access_token, user } = useAuthContext();

  return useQuery({
    queryKey: profileKeys.detail(user?._id),
    queryFn: () => getUserProfile({ token: access_token, id: user?._id }),
    enabled: Boolean(user?._id),
  });
};
