import { updateProfileApi } from "../../../api/user";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { useAuthContext } from "../../auth/hooks/useAuthContext";
import { userKeys } from "../../user/hooks/userKeys";
import { profileKeys } from "./profileKeys";

export const useUpdateProfile = () => {
  const { user } = useAuthContext();

  return useApiMutation(
    (variables) => updateProfileApi({ ...variables, id: user?._id }),
    {
      success: "Profile updated",
      failure: "Could not update profile",
      invalidate: [profileKeys.all, userKeys.all],
    },
  );
};
