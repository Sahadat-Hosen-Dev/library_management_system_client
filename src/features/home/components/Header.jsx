import { Box, Button, Stack, Typography } from "@mui/material";
import { Link } from "react-router";
import { useAuthContext } from "../../auth/hooks/useAuthContext";
import HeroSlider from "./HeroSlider";
import { scrollBehavior } from "./scrollBehavior";

const shadow = { textShadow: "0 2px 12px rgba(0,0,0,0.6)" };

const Header = () => {
  const { access_token } = useAuthContext();

  const browseBooks = () => {
    document
      .getElementById("books")
      ?.scrollIntoView({ behavior: scrollBehavior() });
  };

  return (
    <Box component="header">
      <HeroSlider>
        <Typography
          component="h1"
          variant="h2"
          sx={{
            ...shadow,
            fontWeight: "bold",
            fontSize: { xs: "2.25rem", md: "4rem" },
          }}
        >
          Welcome to our <br />
          আনোয়ারখালী গণ পাঠাগার
        </Typography>
        <Typography variant="h6" component="p" sx={{ ...shadow, mt: 2 }}>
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
            color="inherit"
            size="large"
          >
            {access_token ? "My borrowed books" : "Join for free"}
          </Button>
        </Stack>
      </HeroSlider>
    </Box>
  );
};

export default Header;
