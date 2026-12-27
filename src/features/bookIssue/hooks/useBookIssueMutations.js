import { createBookIssue, updateStatusApi, deleteBookIssueApi } from "../../../api/bookIssueApi";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { bookKeys } from "../../book/hooks/bookKeys";
import { bookIssueKeys } from "./bookIssueKeys";

export const useCreateBookIssue = () =>
  useApiMutation(createBookIssue, {
    success: "Book issued",
    failure: "Could not issue book",
    invalidate: [bookIssueKeys.all, bookKeys.all],
  });

export const useUpdateBookIssueStatus = () =>
  useApiMutation(updateStatusApi, {
    success: "Status updated",
    failure: "Could not update status",
    invalidate: [bookIssueKeys.all, bookKeys.all],
  });

export const useDeleteBookIssue = () =>
  useApiMutation(deleteBookIssueApi, {
    success: "Book issue deleted",
    failure: "Could not delete book issue",
    invalidate: [bookIssueKeys.all, bookKeys.all],
  });
