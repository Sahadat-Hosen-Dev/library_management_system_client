import { Box } from "@mui/material";
import BookCard from "./BookCard";
import NoData from "../../../components/shared/NoData";
import { bookGrid } from "./bookGrid";

const BookLists = ({ books }) => {
  if (books.length === 0) {
    return <NoData message="No books found"></NoData>;
  }

  return (
    <Box sx={bookGrid}>
      {books.map((book) => (
        <BookCard key={book._id} book={book}></BookCard>
      ))}
    </Box>
  );
};

export default BookLists;
