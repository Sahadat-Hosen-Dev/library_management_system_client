import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { createBookApi, editBookApi, deleteBookApi } from "../../../api/bookApi";
import { useAuthContext } from "../../auth/hooks/useAuthContext";
import { bookKeys } from "./bookKeys";

const useBookMutation = (apiFn, { success, failure }) => {
  const queryClient = useQueryClient();
  const { access_token } = useAuthContext();

  return useMutation({
    mutationFn: (variables) => apiFn({ ...variables, token: access_token }),
    onSuccess: () => {
      toast.success(success);
      return queryClient.invalidateQueries({ queryKey: bookKeys.all });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || failure);
    },
  });
};

export const useCreateBook = () =>
  useBookMutation(createBookApi, {
    success: "Book created",
    failure: "Could not create book",
  });

export const useUpdateBook = () =>
  useBookMutation(editBookApi, {
    success: "Book updated",
    failure: "Could not update book",
  });

export const useDeleteBook = () =>
  useBookMutation(deleteBookApi, {
    success: "Book deleted",
    failure: "Could not delete book",
  });
