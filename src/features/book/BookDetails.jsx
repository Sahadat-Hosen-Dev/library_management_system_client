import { Box, Button, Divider } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Link, useParams } from "react-router";
import BookSection from "./components/BookSection";
import LoadingUi from "../../components/shared/LoadingUi";
import ShowError from "../../components/shared/ShowError";
import { useBook } from "./hooks/useBookQueries";
import { ReviewManagement } from "../review";
import Summary from "./components/Summary";

export const BookDetails = () => {
  const { id } = useParams();
  const { data, isPending, isError } = useBook(id);

  if (isPending) return <LoadingUi />;
  if (isError && !data) return <ShowError />;

  const book = data.data;

  return (
    <Box sx={{ pt: 12 }}>
      <Box sx={{ maxWidth: 1100, mx: "auto", px: 2 }}>
        <Button
          component={Link}
          to="/"
          startIcon={<ArrowBackIcon />}
          sx={{ mb: 2 }}
        >
          Back to books
        </Button>
        <BookSection book={book}></BookSection>
        <Summary book={book}></Summary>
      </Box>
      <Divider sx={{ mt: 6 }}></Divider>
      <ReviewManagement id={book?._id}></ReviewManagement>
    </Box>
  );
};
