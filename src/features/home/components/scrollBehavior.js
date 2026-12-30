export const prefersReducedMotion = () =>
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

// Smooth scrolling, unless the visitor asked for reduced motion
export const scrollBehavior = () => (prefersReducedMotion() ? "auto" : "smooth");
