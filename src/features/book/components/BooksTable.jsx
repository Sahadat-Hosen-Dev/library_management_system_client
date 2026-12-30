import { useState } from "react";
import {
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
import ImageField from "../../../components/ui/ImageField";
import ConfirmDialog from "../../../components/shared/ConfirmDialog";
import { tableContainerSx, tableHeadSx } from "../../../components/shared/tableStyles";
import { useDeleteBook } from "../hooks/useBookMutations";
import EditBook from "./EditBook";

export const BooksTable = ({ books, page = 1, limit = 10, onDeleted }) => {
  const { mutate: deleteBook, isPending } = useDeleteBook();
  const [bookToDelete, setBookToDelete] = useState(null);

  const handleDeleteBook = ({ id }) => {
    deleteBook({ id }, { onSuccess: () => onDeleted?.() });
  };

  return (
    <TableContainer sx={tableContainerSx}>
      <Table sx={{ minWidth: 650 }} aria-label="books">
        <TableHead>
          <TableRow sx={tableHeadSx}>
            <TableCell>No.</TableCell>
            <TableCell>Book</TableCell>
            <TableCell align="center">In Stock</TableCell>
            <TableCell align="center">Status</TableCell>
            <TableCell align="right">Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {books?.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} align="center" sx={{ py: 6, color: "text.secondary" }}>
                No books found
              </TableCell>
            </TableRow>
          )}
          {books?.map((item, index) => (
            <TableRow key={item?._id} hover sx={{ "&:last-child td": { border: 0 } }}>
              <TableCell>{(page - 1) * limit + index + 1}</TableCell>
              <TableCell>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <ImageField
                    title={item?.name}
                    img={item?.image}
                    height="60px"
                    width="44px"
                    rounded="6px"
                    sx={{ objectFit: "cover", bgcolor: "#eef8f9" }}
                  ></ImageField>
                  <Box>
                    <Typography sx={{ fontWeight: 500 }}>{item?.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {item?.authorName}
                    </Typography>
                  </Box>
                </Box>
              </TableCell>
              <TableCell align="center">{item?.inStock}</TableCell>
              <TableCell align="center">
                <Chip
                  size="small"
                  label={item?.status === "out_of_stock" ? "Out of stock" : "Available"}
                  color={item?.status === "out_of_stock" ? "error" : "success"}
                />
              </TableCell>
              <TableCell align="right">
                <Box sx={{ display: "flex", justifyContent: "flex-end", alignItems: "center" }}>
                  <EditBook id={item?._id} book={item}></EditBook>
                  <Tooltip title="Delete">
                    <span>
                      <IconButton
                        aria-label={`Delete ${item?.name}`}
                        color="error"
                        disabled={isPending}
                        onClick={() => setBookToDelete(item)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </span>
                  </Tooltip>
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <ConfirmDialog
        open={Boolean(bookToDelete)}
        message={`Delete book "${bookToDelete?.name}"?`}
        onConfirm={() => handleDeleteBook({ id: bookToDelete._id })}
        handleClose={() => setBookToDelete(null)}
      />
    </TableContainer>
  );
};
