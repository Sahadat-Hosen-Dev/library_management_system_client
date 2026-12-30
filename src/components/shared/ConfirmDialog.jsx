import { Box, Button, Typography } from "@mui/material";
import ModalUi from "./ModalUi";

// Asks before a delete. The modal's own Close button cancels.
const ConfirmDialog = ({ open, message, onConfirm, handleClose }) => {
  const handleConfirm = () => {
    handleClose();
    onConfirm();
  };

  return (
    <ModalUi open={open} handleClose={handleClose}>
      <Typography textAlign="center" sx={{ mb: 2 }}>
        {message}
      </Typography>
      <Box sx={{ display: "flex", justifyContent: "center" }}>
        <Button onClick={handleConfirm} variant="contained" color="error">
          Delete
        </Button>
      </Box>
    </ModalUi>
  );
};

export default ConfirmDialog;
