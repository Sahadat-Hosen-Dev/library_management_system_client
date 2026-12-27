import { Box, Divider } from "@mui/material";
import { useParams } from "react-router";
import BookSection from "./components/BookSection";
import LoadingUi from "../../components/shared/LoadingUi";
import ShowError from "../../components/shared/ShowError";
import { useBook } from "./hooks/useBookQueries";
import { ReviewManagement } from "../review";

export const BookDetails = () => {
  const { id } = useParams();
  const { data, isPending, isError } = useBook(id);

  if (isPending) return <LoadingUi />;
  if (isError && !data) return <ShowError />;

  const book = data.data;

  return (
    <Box sx={{ mt: 15 }}>
      <BookSection book={book}></BookSection>
      <Divider></Divider>
      <ReviewManagement id={book?._id}></ReviewManagement>
    </Box>
  );
};
