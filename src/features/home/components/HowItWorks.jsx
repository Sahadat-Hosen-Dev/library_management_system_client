import { useState } from "react";
import { Box, Button, Paper, Step, StepButton, Stepper, Typography } from "@mui/material";

const steps = [
  {
    label: "Pick a book",
    text: "Look through the list below and open Details to read about a book.",
  },
  {
    label: "Request it",
    text: "Press Book Issue, then Confirm. You need to be logged in.",
  },
  {
    label: "Read and return",
    text: "Take the book home and return it within 30 days.",
  },
];

const HowItWorks = () => {
  const [active, setActive] = useState(0);

  return (
    <Box component="section" sx={{ maxWidth: 800, mx: "auto", my: 6, px: 2 }}>
      <Typography
        variant="h5"
        component="h2"
        align="center"
        sx={{ fontWeight: "bold", mb: 3 }}
      >
        How to Borrow
      </Typography>

      <Paper elevation={2} sx={{ p: { xs: 2, sm: 4 }, borderRadius: 3 }}>
        <Stepper nonLinear alternativeLabel activeStep={active}>
          {steps.map((step, index) => (
            <Step key={step.label}>
              <StepButton onClick={() => setActive(index)}>{step.label}</StepButton>
            </Step>
          ))}
        </Stepper>

        <Typography aria-live="polite" align="center" sx={{ my: 3, minHeight: 48 }}>
          {steps[active].text}
        </Typography>

        <Box sx={{ display: "flex", justifyContent: "space-between" }}>
          <Button disabled={active === 0} onClick={() => setActive(active - 1)}>
            Back
          </Button>
          <Button
            variant="contained"
            disabled={active === steps.length - 1}
            onClick={() => setActive(active + 1)}
          >
            Next
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default HowItWorks;
