import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { useAuthContext } from "../features/auth/hooks/useAuthContext";

export const useApiMutation = (apiFn, { success, failure, invalidate }) => {
  const queryClient = useQueryClient();
  const { access_token } = useAuthContext();

  return useMutation({
    mutationFn: (variables) => apiFn({ ...variables, token: access_token }),
    onSuccess: () => {
      toast.success(success);
      return Promise.all(
        invalidate.map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      );
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || failure);
    },
  });
};
