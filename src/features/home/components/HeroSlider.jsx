import { useEffect, useState } from "react";
import { Box, IconButton } from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import PauseIcon from "@mui/icons-material/Pause";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import { photos } from "./photos";
import { prefersReducedMotion } from "./scrollBehavior";

export const SLIDE_TIME = 6000;

const controlSx = { color: "white", bgcolor: "rgba(0,0,0,0.35)", "&:hover": { bgcolor: "rgba(0,0,0,0.6)" } };

// Cross-fading photos behind whatever is passed as children
const HeroSlider = ({ children }) => {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // the other photos wait until the first one has arrived
  const [firstLoaded, setFirstLoaded] = useState(false);
  const reduced = prefersReducedMotion();

  const show = (next) => setIndex((next + photos.length) % photos.length);

  useEffect(() => {
    if (!playing || hovered || focused || reduced) return;
    const timer = setTimeout(() => setIndex((index + 1) % photos.length), SLIDE_TIME);
    return () => clearTimeout(timer);
  }, [index, playing, hovered, focused, reduced]);

  // only the text and controls pause it: the photo itself fills most screens
  const pauseProps = {
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
    // keyboard focus only, so a mouse click on Play does not keep it paused
    onFocus: (event) => setFocused(event.target.matches(":focus-visible")),
    onBlur: () => setFocused(false),
  };

  return (
    <Box
      aria-roledescription="carousel"
      aria-label="Photos"
      component="section"
      sx={{
        position: "relative",
        overflow: "hidden",
        // starts below the fixed navbar
        mt: "68px",
        minHeight: { xs: "75vh", md: "calc(100vh - 68px)" },
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#12343b",
      }}
    >
      {photos.map((photo, i) =>
        i === 0 || i === index || firstLoaded ? (
          <Box
            key={photo.src}
            component="img"
            src={photo.src}
            alt={photo.alt}
            aria-hidden={i !== index}
            onLoad={i === 0 ? () => setFirstLoaded(true) : undefined}
            sx={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: photo.position,
              opacity: i === index ? 1 : 0,
              transform: i === index ? "scale(1.08)" : "scale(1)",
              transition: "opacity 1.2s, transform 7s ease-out",
              "@media (prefers-reduced-motion: reduce)": { transition: "none", transform: "none" },
            }}
          />
        ) : null,
      )}

      <Box
        sx={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.35) 50%, rgba(10,35,40,0.65) 100%)",
        }}
      />

      <Box {...pauseProps} sx={{ position: "relative", px: 2, py: 14, maxWidth: 900, textAlign: "center", color: "white" }}>
        {children}
      </Box>

      <Box
        {...pauseProps}
        sx={{ position: "absolute", bottom: 20, display: "flex", alignItems: "center", gap: 1 }}
      >
        <IconButton aria-label="Previous photo" onClick={() => show(index - 1)} sx={controlSx}>
          <ChevronLeftIcon />
        </IconButton>
        {photos.map((photo, i) => (
          <Box
            key={photo.src}
            component="button"
            type="button"
            aria-label={`Show photo ${i + 1}`}
            aria-current={i === index ? "true" : undefined}
            onClick={() => show(i)}
            sx={{
              width: i === index ? 28 : 12,
              height: 12,
              p: 0,
              border: 0,
              borderRadius: 6,
              cursor: "pointer",
              bgcolor: i === index ? "#a6e4e7" : "rgba(255,255,255,0.6)",
              transition: "width .3s",
            }}
          />
        ))}
        <IconButton aria-label="Next photo" onClick={() => show(index + 1)} sx={controlSx}>
          <ChevronRightIcon />
        </IconButton>
        {!reduced && (
          <IconButton
            aria-label={playing ? "Pause slideshow" : "Play slideshow"}
            onClick={() => setPlaying(!playing)}
            sx={controlSx}
          >
            {playing ? <PauseIcon /> : <PlayArrowIcon />}
          </IconButton>
        )}
      </Box>
    </Box>
  );
};

export default HeroSlider;
