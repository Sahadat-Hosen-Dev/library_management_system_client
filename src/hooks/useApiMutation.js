import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

export const useApiMutation = (apiFn, { success, failure, invalidate }) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables) => apiFn(variables),
    onSuccess: () => {
      toast.success(success);
      return Promise.all(
        invalidate.map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      );
    },
    onError: (error) => {
      // An expired session already shows its own message
      const sentToken = error.config?.headers?.Authorization;
      if (error.response?.status === 401 && sentToken) return;

      toast.error(error.response?.data?.message || failure);
    },
  });
};
