import { Box, Button, Stack, Typography } from "@mui/material";
import { Link } from "react-router";
import { useAuthContext } from "../../auth/hooks/useAuthContext";
import { scrollBehavior } from "./scrollBehavior";

const Header = () => {
  const { access_token } = useAuthContext();

  const browseBooks = () => {
    document
      .getElementById("books")
      ?.scrollIntoView({ behavior: scrollBehavior() });
  };

  return (
    <Box
      component="header"
      sx={{
        mx: { xs: 2, md: 4 },
        px: 2,
        py: { xs: 6, md: 9 },
        borderRadius: 4,
        textAlign: "center",
        background: "linear-gradient(135deg, #a6e4e7 0%, #e3f7f8 55%, #ebcbae 100%)",
      }}
    >
      <Typography
        component="h1"
        variant="h3"
        sx={{ fontWeight: "bold", fontSize: { xs: "2rem", md: "3rem" } }}
      >
        Welcome to our Public Library
      </Typography>
      <Typography variant="h6" component="p" sx={{ mt: 2, color: "text.secondary" }}>
        Borrow books for free, read them at home, and bring them back.
      </Typography>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        justifyContent="center"
        alignItems="center"
        sx={{ mt: 4 }}
      >
        <Button variant="contained" size="large" onClick={browseBooks}>
          Browse books
        </Button>
        <Button
          component={Link}
          to={access_token ? "/bookIssues" : "/register"}
          variant="outlined"
          size="large"
        >
          {access_token ? "My borrowed books" : "Join for free"}
        </Button>
      </Stack>
    </Box>
  );
};

export default Header;
