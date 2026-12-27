import { createBookApi, editBookApi, deleteBookApi } from "../../../api/bookApi";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { bookKeys } from "./bookKeys";

export const useCreateBook = () =>
  useApiMutation(createBookApi, {
    success: "Book created",
    failure: "Could not create book",
    invalidate: [bookKeys.all],
  });

export const useUpdateBook = () =>
  useApiMutation(editBookApi, {
    success: "Book updated",
    failure: "Could not update book",
    invalidate: [bookKeys.all],
  });

export const useDeleteBook = () =>
  useApiMutation(deleteBookApi, {
    success: "Book deleted",
    failure: "Could not delete book",
    invalidate: [bookKeys.all],
  });
