import { Box } from "@mui/material";
import Header from "./components/Header";
import { BookManagement } from "../book/BookManagement";
import LibraryHighlightsList from "./components/LibraryHighlightsList";
import HowItWorks from "./components/HowItWorks";
import Footer from "./components/Footer";

const Home = () => {
  return (
    <Box sx={{ bgcolor: "#f9f9f9", pt: 12 }}>
      <Header />
      <LibraryHighlightsList />
      <HowItWorks />
      {/* scroll target of "Browse books", clear of the fixed navbar */}
      <Box id="books" sx={{ scrollMarginTop: "90px" }}>
        <BookManagement />
      </Box>
      <Footer />
    </Box>
  );
};

export default Home;
