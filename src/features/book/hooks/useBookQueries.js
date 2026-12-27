import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getBooks, getBookById } from "../../../api/bookApi";
import { bookKeys } from "./bookKeys";

export const useBooks = (params) =>
  useQuery({
    queryKey: bookKeys.list(params),
    queryFn: () => getBooks(params),
    placeholderData: keepPreviousData,
  });

export const useBook = (id) =>
  useQuery({
    queryKey: bookKeys.detail(id),
    queryFn: () => getBookById({ id }),
    enabled: Boolean(id),
  });
