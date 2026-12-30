import { Box, Typography } from "@mui/material";

// Title of an admin page, with room for its main actions
const PageHeader = ({ title, subtitle, children }) => (
  <Box
    sx={{
      display: "flex",
      flexWrap: "wrap",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 2,
      mb: 3,
    }}
  >
    <Box>
      <Typography variant="h5" component="h1" sx={{ fontWeight: "bold" }}>
        {title}
      </Typography>
      {subtitle && <Typography color="text.secondary">{subtitle}</Typography>}
    </Box>
    {children}
  </Box>
);

export default PageHeader;
