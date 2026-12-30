import { Box, InputAdornment, Paper, TextField, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CreateBook from "./components/CreateBook";
import { BooksTable } from "./components/BooksTable";
import ShowError from "../../components/shared/ShowError";
import LoadingUi from "../../components/shared/LoadingUi";
import PageHeader from "../../components/shared/PageHeader";
import PaginationControlled from "../../components/shared/PaginationControlled";
import SelectField from "../../components/ui/SelectField";
import { useBooks } from "./hooks/useBookQueries";
import { useDebouncedValue } from "./hooks/useDebouncedValue";
import { useState } from "react";

export const AdminBookManagement = () => {
  const [pageCount, setPageCount] = useState(1);
  const [filterValue, setFilterValue] = useState("all");
  const [text, setText] = useState("");
  const debouncedText = useDebouncedValue(text);

  // The API has one search field: typed text wins over the status filter
  const typed = text.trim() ? debouncedText.trim() : "";
  const params = {
    page: pageCount,
    limit: 10,
    sort_type: "dsc",
    sort_by: "createdAt",
    search: typed || (filterValue === "all" ? "" : filterValue),
  };

  const { isPending, isError, data } = useBooks(params);

  if (isPending) return <LoadingUi />;

  const handleChange = (event, value) => {
    const numberValue = Number(value);
    setPageCount(numberValue);
  };

  const handleChangeFilterValue = (event) => {
    setFilterValue(event.target.value);
    setText("");
    setPageCount(1);
  };

  const handleSearch = (event) => {
    setText(event.target.value);
    setFilterValue("all");
    setPageCount(1);
  };

  // Step back a page when the only book on it has been deleted
  const handleDeleted = () => {
    if (data.data.length === 1 && pageCount > 1) {
      setPageCount(pageCount - 1);
    }
  };

  const renderBooks = () => {
    if (isError && !data) return <ShowError />;

    const { page, limit, totalPage, totalItems } = data.pagination;

    return (
      <>
        {totalItems !== undefined && (
          <Typography color="text.secondary" sx={{ mb: 1 }}>
            {totalItems} found
          </Typography>
        )}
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
      </>
    );
  };

  return (
    <Box>
      <PageHeader title="Book Management" subtitle="Add, edit and remove books">
        <CreateBook></CreateBook>
      </PageHeader>

      <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
        <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 1, mb: 1 }}>
          <TextField
            value={text}
            onChange={handleSearch}
            type="search"
            size="small"
            placeholder="Search by book or author"
            slotProps={{
              htmlInput: { "aria-label": "Search books" },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              },
            }}
            sx={{ width: { xs: "100%", sm: 320 } }}
          />
          <SelectField
            label="Filter by status"
            value={filterValue}
            onChange={handleChangeFilterValue}
            minWidth={180}
            options={[
              { value: "all", label: "All" },
              { value: "available", label: "Available" },
              { value: "out_of_stock", label: "Out of stock" },
            ]}
          ></SelectField>
        </Box>
        {renderBooks()}
      </Paper>
    </Box>
  );
};
