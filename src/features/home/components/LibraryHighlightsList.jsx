import { Box, Paper, Typography } from "@mui/material";

const libraryHighlights = [
  "✅ Anyone can borrow books without paying any fees.",
  "📘 Our collection includes fiction, non-fiction, academic texts, biographies, and children's books.",
  "🏠 You can take books home and return them when you're done.",
  "📖 Whether you're studying, researching, or simply reading for fun — we have something for everyone.",
  "🌍 The library is open to all, regardless of age or background.",
  "🔁 After reading, return the book so others can enjoy it too.",
];

const LibraryHighlightsList = () => {
  return (
    <Box component="section" sx={{ maxWidth: 1100, mx: "auto", my: 6, px: 2 }}>
      <Typography
        variant="h5"
        component="h2"
        align="center"
        sx={{ fontWeight: "bold", mb: 3 }}
      >
        Why Choose Our Library?
      </Typography>

      <Box
        component="ul"
        sx={{
          listStyle: "none",
          m: 0,
          p: 0,
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" },
        }}
      >
        {libraryHighlights.map((item) => {
          const emoji = item.slice(0, 2).trim();
          const text = item.slice(2).trim();

          return (
            <Paper
              component="li"
              key={item}
              elevation={2}
              sx={{
                p: 3,
                textAlign: "center",
                borderRadius: 3,
                border: "2px solid transparent",
                transition: "transform .2s, box-shadow .2s, border-color .2s",
                "&:hover": {
                  transform: "translateY(-6px)",
                  boxShadow: 8,
                  borderColor: "#a6e4e7",
                },
                "@media (prefers-reduced-motion: reduce)": {
                  transition: "none",
                  "&:hover": { transform: "none" },
                },
              }}
            >
              <Typography component="span" aria-hidden="true" sx={{ fontSize: "2.5rem" }}>
                {emoji}
              </Typography>
              <Typography sx={{ mt: 1 }}>{text}</Typography>
            </Paper>
          );
        })}
      </Box>
    </Box>
  );
};

export default LibraryHighlightsList;
