import { Component } from "react";
import { Box, Button } from "@mui/material";
import ShowError from "./ShowError";

// Without this, an error while rendering leaves a blank page
class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <ShowError />
        {/* A full page load clears the broken state */}
        <Button href="/" variant="contained">
          Go to home
        </Button>
      </Box>
    );
  }
}

export default ErrorBoundary;
