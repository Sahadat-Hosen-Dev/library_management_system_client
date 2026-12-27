import { deleteUserApi } from "../../../api/user";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { userKeys } from "./userKeys";

export const useDeleteUser = () =>
  useApiMutation(deleteUserApi, {
    success: "User deleted",
    failure: "Could not delete user",
    invalidate: [userKeys.all],
  });
