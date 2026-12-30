import { Box, Typography } from "@mui/material";
import BookLists from "./components/BookLists";
import BookFilters from "./components/BookFilters";
import BookCardSkeleton from "./components/BookCardSkeleton";
import ShowError from "../../components/shared/ShowError";
import PaginationControlled from "../../components/shared/PaginationControlled";
import { useBooks } from "./hooks/useBookQueries";
import { useDebouncedValue } from "./hooks/useDebouncedValue";
import { useState } from "react";

export const BookManagement = () => {
  const [pageCount, setPageCount] = useState(1);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("all");
  const debouncedText = useDebouncedValue(text);

  // The API has one search field: typed text wins over the status chips
  const typed = text.trim() ? debouncedText.trim() : "";
  const params = {
    page: pageCount,
    limit: 10,
    sort_type: "dsc",
    sort_by: "createdAt",
    search: typed || (status === "all" ? "" : status),
  };

  const { isPending, isError, data, isPlaceholderData } = useBooks(params);

  const handleChange = (event, value) => {
    const numberValue = Number(value);
    setPageCount(numberValue);
  };

  const handleTextChange = (value) => {
    setText(value);
    setPageCount(1);
  };

  const handleStatusChange = (value) => {
    setStatus(value);
    setText("");
    setPageCount(1);
  };

  const renderBooks = () => {
    if (isPending) return <BookCardSkeleton />;
    if (isError && !data) return <ShowError />;

    const { page, totalPage, totalItems } = data.pagination;

    return (
      <>
        {totalItems !== undefined && (
          <Typography color="text.secondary" sx={{ mb: 2 }} aria-live="polite">
            {totalItems} {Number(totalItems) === 1 ? "book" : "books"}
          </Typography>
        )}
        {/* dimmed while the results of a new search are on their way */}
        <Box sx={{ opacity: isPlaceholderData ? 0.5 : 1, transition: "opacity .2s" }}>
          <BookLists books={data.data}></BookLists>
        </Box>
        {totalPage > 1 && (
          <PaginationControlled
            sx={{ justifyContent: "center" }}
            page={Number(page)}
            count={totalPage}
            handleChange={handleChange}
          ></PaginationControlled>
        )}
      </>
    );
  };

  return (
    <Box component="section" sx={{ py: 6, px: { xs: 2, md: 4 }, maxWidth: 1200, mx: "auto" }}>
      <Typography component="h2" sx={{ textAlign: "center", fontWeight: "bold" }} variant="h3">
        Books
      </Typography>
      <Typography align="center" color="text.secondary" sx={{ mb: 4 }}>
        Find your next read
      </Typography>

      <BookFilters
        text={text}
        status={text.trim() ? null : status}
        onTextChange={handleTextChange}
        onStatusChange={handleStatusChange}
      />

      <Box sx={{ mt: 4 }}>{renderBooks()}</Box>
    </Box>
  );
};
