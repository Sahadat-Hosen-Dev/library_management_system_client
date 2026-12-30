import { Box } from "@mui/material";
import Header from "./components/Header";
import { BookManagement } from "../book/BookManagement";
import Gallery from "./components/Gallery";
import LibraryHighlightsList from "./components/LibraryHighlightsList";
import HowItWorks from "./components/HowItWorks";
import Reveal from "./components/Reveal";
import Footer from "./components/Footer";

const Home = () => {
  // mx cancels the browser's 8px body margin, so the photos reach both edges
  return (
    <Box sx={{ bgcolor: "#f9f9f9", mx: -1 }}>
      <Header />
      {/* scroll target of "Browse books", clear of the fixed navbar */}
      <Box id="books" sx={{ scrollMarginTop: "90px" }}>
        <BookManagement />
      </Box>
      <Reveal>
        <Gallery />
      </Reveal>
      <Reveal>
        <LibraryHighlightsList />
      </Reveal>
      <Reveal>
        <HowItWorks />
      </Reveal>
      <Footer />
    </Box>
  );
};

export default Home;
