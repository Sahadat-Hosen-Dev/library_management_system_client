import { Box, Paper, Typography } from "@mui/material";
import LocalLibraryIcon from "@mui/icons-material/LocalLibrary";

// The frame shared by login and register: a welcome panel beside the form
const AuthLayout = ({ heading, text, children }) => (
  <Box sx={{ pt: 14, pb: 6, px: 2, display: "flex", justifyContent: "center" }}>
    <Paper
      elevation={4}
      sx={{
        width: "100%",
        maxWidth: 880,
        borderRadius: 4,
        overflow: "hidden",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
      }}
    >
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          p: 5,
          background: "linear-gradient(160deg, #a6e4e7 0%, #ebcbae 100%)",
        }}
      >
        <LocalLibraryIcon sx={{ fontSize: 80, mb: 2 }} />
        <Typography variant="h4" component="p" sx={{ fontWeight: "bold" }}>
          {heading}
        </Typography>
        <Typography sx={{ mt: 2 }}>{text}</Typography>
      </Box>

      <Box sx={{ p: { xs: 2, sm: 4 }, textAlign: "center" }}>{children}</Box>
    </Paper>
  </Box>
);

export default AuthLayout;
