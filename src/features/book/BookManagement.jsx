import { Box, Typography } from "@mui/material";
import BookLists from "./components/BookLists";
import ShowError from "../../components/shared/ShowError";
import SkeletonUi from "../../components/shared/SkeletonUi";
import PaginationControlled from "../../components/shared/PaginationControlled";
import { useBooks } from "./hooks/useBookQueries";
import { useState } from "react";

export const BookManagement = () => {
  const [pageCount, setPageCount] = useState(1);

  const params = {
    page: pageCount,
    limit: 10,
    sort_type: "dsc",
    sort_by: "createdAt",
    search: "",
  };

  const { isPending, isError, data } = useBooks(params);

  if (isPending) return <SkeletonUi />;
  if (isError && !data) return <ShowError />;

  const { page, totalPage } = data.pagination;

  const handleChange = (event, value) => {
    const numberValue = Number(value);
    setPageCount(numberValue);
  };

  return (
    <Box sx={{ mt: 10 }}>
      <Typography sx={{ textAlign: "center", fontWeight: "bold" }} variant="h3">
        Books
      </Typography>
      <Box sx={{ bgcolor: "#ebcbae", p: 1 }}>
        <BookLists isLoading={isPending} books={data.data}></BookLists>
        {totalPage > 1 && (
          <PaginationControlled
            sx={{ justifyContent: "center" }}
            page={Number(page)}
            count={totalPage}
            handleChange={handleChange}
          ></PaginationControlled>
        )}
      </Box>
    </Box>
  );
};
