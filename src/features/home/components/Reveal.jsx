import { useEffect, useRef, useState } from "react";
import { Box } from "@mui/material";
import { prefersReducedMotion } from "./scrollBehavior";

// Fades its content in the first time it is scrolled to
const Reveal = ({ children }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(
    () => !window.IntersectionObserver || prefersReducedMotion(),
  );

  useEffect(() => {
    if (visible) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.1 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <Box
      ref={ref}
      sx={{
        opacity: visible ? 1 : 0,
        transform: visible ? "none" : "translateY(32px)",
        transition: "opacity .7s, transform .7s",
      }}
    >
      {children}
    </Box>
  );
};

export default Reveal;
