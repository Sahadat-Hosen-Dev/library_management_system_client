import { Box, Typography } from "@mui/material";
import CreateBook from "./components/CreateBook";
import { BooksTable } from "./components/BooksTable";
import ShowError from "../../components/shared/ShowError";
import LoadingUi from "../../components/shared/LoadingUi";
import PaginationControlled from "../../components/shared/PaginationControlled";
import SelectField from "../../components/ui/SelectField";
import { useBooks } from "./hooks/useBookQueries";
import { useState } from "react";

export const AdminBookManagement = () => {
  const [pageCount, setPageCount] = useState(1);
  const [filterValue, setFilterValue] = useState("all");

  const params = {
    page: pageCount,
    limit: 10,
    sort_type: "dsc",
    sort_by: "createdAt",
    search: filterValue === "all" ? "" : filterValue,
  };

  const { isPending, isError, data } = useBooks(params);

  if (isPending) return <LoadingUi />;
  if (isError && !data) return <ShowError />;

  const { page, limit, totalPage } = data.pagination;

  const handleChange = (event, value) => {
    const numberValue = Number(value);
    setPageCount(numberValue);
  };

  const handleChangeFilterValue = (event) => {
    setFilterValue(event.target.value);
    setPageCount(1);
  };

  // Step back a page when the only book on it has been deleted
  const handleDeleted = () => {
    if (data.data.length === 1 && pageCount > 1) {
      setPageCount(pageCount - 1);
    }
  };

  return (
    <Box sx={{ mt: 2, mb: 10 }}>
      <Typography variant="h4" sx={{ fontWeight: "bold", textAlign: "center" }}>
        Book Management
      </Typography>

      <Box sx={{ display: "flex", justifyContent: "space-between", px: 3 }}>
        <SelectField
          label="Filter by status"
          value={filterValue}
          onChange={handleChangeFilterValue}
          options={[
            { value: "all", label: "all" },
            { value: "available", label: "available" },
            { value: "out_of_stock", label: "out_of_stock" },
          ]}
        ></SelectField>
        <CreateBook></CreateBook>
      </Box>
      <BooksTable
        books={data.data}
        page={Number(page)}
        limit={Number(limit)}
        onDeleted={handleDeleted}
      ></BooksTable>
      {totalPage > 1 && (
        <PaginationControlled
          page={Number(page)}
          count={totalPage}
          handleChange={handleChange}
        ></PaginationControlled>
      )}
    </Box>
  );
};
