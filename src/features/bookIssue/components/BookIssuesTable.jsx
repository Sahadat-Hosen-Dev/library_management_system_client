import * as React from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import DeleteIcon from "@mui/icons-material/Delete";
import { format } from "date-fns";
import { useUpdateBookIssueStatus } from "../hooks/useBookIssueMutations";
import { Box, Button, IconButton, Tooltip, Typography } from "@mui/material";
import StatusChip from "./StatusChip";
import { statuses } from "./status";
import SelectField from "../../../components/ui/SelectField";
import ConfirmDialog from "../../../components/shared/ConfirmDialog";
import ModalUi from "../../../components/shared/ModalUi";
import { tableContainerSx, tableHeadSx } from "../../../components/shared/tableStyles";
import { Controller, useForm } from "react-hook-form";
import { useAuthContext } from "../../auth/hooks/useAuthContext";

const UpdateStatusForm = ({ handleClose, id }) => {
  const {
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: { status: "" } });
  const { mutate: updateStatus, isPending } = useUpdateBookIssueStatus();

  const onSubmit = (data) => {
    updateStatus(
      { id, status: data?.status },
      {
        onSuccess: () => {
          handleClose();
          reset();
        },
      },
    );
  };
  return (
    <Box sx={{ display: "flex", justifyContent: "center" }}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Controller
            name="status"
            control={control}
            rules={{ required: "Choose a status" }}
            render={({ field }) => (
              <SelectField
                {...field}
                label="Status"
                size="small"
                options={Object.entries(statuses).map(([value, { label }]) => ({
                  value,
                  label,
                }))}
              />
            )}
          />

          <Button
            type="submit"
            disabled={isPending}
            size="small"
            variant="contained"
          >
            confirm
          </Button>
        </Box>
        {errors.status && (
          <Typography color="error" variant="caption">
            {errors.status.message}
          </Typography>
        )}
      </form>
    </Box>
  );
};

const UpdateStatusSection = ({ id }) => {
  const [open, setOpen] = React.useState(false);

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };
  return (
    <>
      <Button onClick={handleOpen} variant="contained" size="small">
        update status
      </Button>
      <Box>
        <ModalUi open={open} handleClose={handleClose}>
          <UpdateStatusForm
            id={id}
            handleClose={handleClose}
          ></UpdateStatusForm>
        </ModalUi>
      </Box>
    </>
  );
};

// less important columns make way on phones
const wideOnly = { display: { xs: "none", sm: "table-cell" } };

export default function BookIssuesTable({
  bookIssues,
  limit = 10,
  page = 1,
  handleDeleteBookIssue,
  role = "user",
}) {
  const { user } = useAuthContext();
  const [issueToDelete, setIssueToDelete] = React.useState(null);
  const isAdminTable = role === "admin";

  return (
    <TableContainer component={Paper} sx={tableContainerSx}>
      <Table sx={{ minWidth: { sm: 650 } }} aria-label="book issues">
        <TableHead>
          <TableRow sx={tableHeadSx}>
            <TableCell sx={wideOnly}>No.</TableCell>
            <TableCell>Book</TableCell>
            {isAdminTable && <TableCell>Borrower</TableCell>}
            <TableCell align="center">
              Status
            </TableCell>
            <TableCell sx={wideOnly} align="center">
              Issue Date
            </TableCell>
            <TableCell align="center">
              Action
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {bookIssues?.length === 0 ? (
            <TableRow>
              <TableCell colSpan={isAdminTable ? 6 : 5} align="center" sx={{ py: 6, color: "text.secondary" }}>
                No book issues found
              </TableCell>
            </TableRow>
          ) : (
            bookIssues?.map((item, index) => {
              const locked =
                (item?.status === "overdue" || item?.status === "public_hand") &&
                user?.role !== "admin";

              return (
                <TableRow
                  key={item?._id ?? index}
                  hover
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell component="th" scope="row" sx={wideOnly}>
                    {(page - 1) * limit + index + 1}
                  </TableCell>
                  <TableCell>
                    <Typography sx={{ fontWeight: 500 }}>{item?.book?.name}</Typography>
                    {!isAdminTable && item?.book?.authorName && (
                      <Typography variant="body2" color="text.secondary">
                        {item.book.authorName}
                      </Typography>
                    )}
                  </TableCell>
                  {isAdminTable && <TableCell>{item?.user?.username}</TableCell>}
                  <TableCell align="center">
                    <StatusChip status={item?.status} />
                  </TableCell>
                  <TableCell align="center" sx={wideOnly}>
                    {format(new Date(item?.createdAt), "MM/dd/yyyy")}
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 1 }}>
                      {isAdminTable && <UpdateStatusSection id={item?._id}></UpdateStatusSection>}

                      <Tooltip title={locked ? "A borrowed book cannot be removed" : "Delete"}>
                        {/* a disabled button gives no events, the span gets them for it */}
                        <span>
                          <IconButton
                            aria-label={`Delete issue of ${item?.book?.name}`}
                            color="error"
                            disabled={locked}
                            onClick={() => setIssueToDelete(item)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
      <ConfirmDialog
        open={Boolean(issueToDelete)}
        message={`Delete the issue of "${issueToDelete?.book?.name}"?`}
        onConfirm={() => handleDeleteBookIssue({ id: issueToDelete._id })}
        handleClose={() => setIssueToDelete(null)}
      />
    </TableContainer>
  );
}
