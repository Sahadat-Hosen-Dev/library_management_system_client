import { useState } from "react";
import {
  Avatar,
  Box,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { useDeleteUser } from "../hooks/useUserMutations";
import ConfirmDialog from "../../../components/shared/ConfirmDialog";
import { tableContainerSx, tableHeadSx } from "../../../components/shared/tableStyles";

export const UserTable = ({ users, page = 1, limit = 10 }) => {
  const { mutate: deleteUser, isPending } = useDeleteUser();
  const [userToDelete, setUserToDelete] = useState(null);

  return (
    <TableContainer sx={tableContainerSx}>
      <Table sx={{ minWidth: 650 }} aria-label="users">
        <TableHead>
          <TableRow sx={tableHeadSx}>
            <TableCell>No.</TableCell>
            <TableCell>User</TableCell>
            <TableCell>Role</TableCell>
            <TableCell>Phone</TableCell>
            <TableCell>Village</TableCell>
            <TableCell align="right">Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {users?.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} align="center" sx={{ py: 6, color: "text.secondary" }}>
                No users found
              </TableCell>
            </TableRow>
          )}
          {users?.map((item, index) => {
            const isAdmin = item?.role === "admin";
            return (
              <TableRow key={item?._id} hover sx={{ "&:last-child td": { border: 0 } }}>
                <TableCell>{(page - 1) * limit + index + 1}</TableCell>
                <TableCell>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Avatar src={item?.profile?.avator} alt="" sx={{ width: 36, height: 36 }} />
                    <Box>
                      <Typography sx={{ fontWeight: 500 }}>{item?.username}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item?.email}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={item?.role}
                    size="small"
                    color={isAdmin ? "primary" : "default"}
                    variant={isAdmin ? "filled" : "outlined"}
                  />
                </TableCell>
                <TableCell>{item?.profile?.phone || "N/A"}</TableCell>
                <TableCell>{item?.profile?.village || "N/A"}</TableCell>
                <TableCell align="right">
                  <Tooltip title={isAdmin ? "Admins cannot be deleted" : "Delete"}>
                    {/* a disabled button gives no events, the span gets them for it */}
                    <span>
                      <IconButton
                        aria-label={`Delete ${item?.username}`}
                        color="error"
                        disabled={isAdmin || isPending}
                        onClick={() => setUserToDelete(item)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </span>
                  </Tooltip>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <ConfirmDialog
        open={Boolean(userToDelete)}
        message={`Delete user "${userToDelete?.username}"?`}
        onConfirm={() => deleteUser({ id: userToDelete._id })}
        handleClose={() => setUserToDelete(null)}
      />
    </TableContainer>
  );
};
