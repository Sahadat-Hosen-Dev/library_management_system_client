import { useState } from "react";
import { Box, ButtonBase, Dialog, IconButton, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { photos } from "./photos";

const arrowSx = { position: "absolute", top: "50%", transform: "translateY(-50%)", color: "white", bgcolor: "rgba(0,0,0,0.5)" };

const Gallery = () => {
  // the photo shown full screen, or null
  const [open, setOpen] = useState(null);

  const step = (by) => setOpen((open + by + photos.length) % photos.length);

  const handleKeyDown = (event) => {
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  };

  return (
    <Box component="section" sx={{ maxWidth: 1200, mx: "auto", my: 8, px: 2 }}>
      <Typography variant="h4" component="h2" align="center" sx={{ fontWeight: "bold", mb: 3 }}>
        Gallery
      </Typography>

      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "1fr", md: "2fr 1fr" },
          gridAutoRows: { xs: 220, md: 180 },
        }}
      >
        {photos.map((photo, i) => (
          <ButtonBase
            key={photo.src}
            aria-label={`Open photo ${i + 1}`}
            onClick={() => setOpen(i)}
            sx={{
              gridRow: { md: i === 0 ? "span 3" : "span 1" },
              borderRadius: 3,
              overflow: "hidden",
              boxShadow: 3,
              "& img": { transition: "transform .4s" },
              "&:hover img, &.Mui-focusVisible img": { transform: "scale(1.07)" },
              "&.Mui-focusVisible": { outline: "3px solid", outlineColor: "primary.main" },
              "@media (prefers-reduced-motion: reduce)": {
                "& img": { transition: "none" },
                "&:hover img": { transform: "none" },
              },
            }}
          >
            <Box
              component="img"
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              sx={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: photo.position }}
            />
          </ButtonBase>
        ))}
      </Box>

      <Dialog
        fullScreen
        open={open !== null}
        onClose={() => setOpen(null)}
        onKeyDown={handleKeyDown}
        slotProps={{ paper: { "aria-label": "Photo viewer", sx: { bgcolor: "rgba(0,0,0,0.95)" } } }}
      >
        {open !== null && (
          <Box sx={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Box
              component="img"
              src={photos[open].src}
              alt={photos[open].alt}
              sx={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
            />
            <IconButton aria-label="Close" onClick={() => setOpen(null)} sx={{ position: "absolute", top: 16, right: 16, color: "white" }}>
              <CloseIcon />
            </IconButton>
            <IconButton aria-label="Previous photo" onClick={() => step(-1)} sx={{ ...arrowSx, left: 12 }}>
              <ChevronLeftIcon />
            </IconButton>
            <IconButton aria-label="Next photo" onClick={() => step(1)} sx={{ ...arrowSx, right: 12 }}>
              <ChevronRightIcon />
            </IconButton>
          </Box>
        )}
      </Dialog>
    </Box>
  );
};

export default Gallery;
