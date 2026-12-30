import { useState } from "react";
import { Box, Paper, Typography } from "@mui/material";
import { useUsers } from "./hooks/useUserQueries";
import { UserTable } from "./components/UserTable";
import DashboardStats from "./components/DashboardStats";
import SelectField from "../../components/ui/SelectField";
import PageHeader from "../../components/shared/PageHeader";
import PaginationControlled from "../../components/shared/PaginationControlled";
import LoadingUi from "../../components/shared/LoadingUi";
import ShowError from "../../components/shared/ShowError";

export const UserManagement = () => {
  const [pageCount, setPageCount] = useState(1);
  const [filterValue, setFilterValue] = useState("all");

  const params = {
    page: pageCount,
    limit: 10,
    sort_type: "dsc",
    sort_by: "updatedAt",
    search: filterValue === "all" ? "" : filterValue,
  };

  const { data, isPending, isError, isPlaceholderData } = useUsers(params);

  // Step back a page when the current one has no rows left
  if (!isPlaceholderData && data?.data?.length === 0 && pageCount > 1) {
    setPageCount(pageCount - 1);
  }

  if (isPending) return <LoadingUi></LoadingUi>;
  if (isError && !data) return <ShowError></ShowError>;

  const { page, limit, totalPage, totalItems } = data.pagination;

  const handleChange = (event, value) => {
    const numberValue = Number(value);
    setPageCount(numberValue);
  };

  const handleChangeFilterValue = (event) => {
    setFilterValue(event.target.value);
    setPageCount(1);
  };

  return (
    <Box>
      <PageHeader title="User Management" subtitle="Everyone registered at the library" />
      <DashboardStats />

      <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
        <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 1, mb: 1 }}>
          <Typography color="text.secondary">
            {totalItems !== undefined && `${totalItems} found`}
          </Typography>
          <SelectField
            label="Filter by role"
            value={filterValue}
            onChange={handleChangeFilterValue}
            options={[
              { value: "all", label: "All" },
              { value: "user", label: "User" },
              { value: "admin", label: "Admin" },
            ]}
          ></SelectField>
        </Box>
        <UserTable users={data.data} page={Number(page)} limit={Number(limit)}></UserTable>

        {totalPage > 1 && (
          <PaginationControlled page={Number(page)} count={totalPage} handleChange={handleChange}></PaginationControlled>
        )}
      </Paper>
    </Box>
  );
};

UserManagement.displayName = "UserManagement";
