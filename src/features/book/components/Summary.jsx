import { Box } from "@mui/material";
import TextField from "../../../components/ui/TextField";

const Summary = ({ book }) => {
  return (
    <Box sx={{ mt: 4 }}>
      <TextField variant="h6">Summary</TextField>
      <TextField
        variant="body1"
        sx={{ whiteSpace: "pre-line", lineHeight: 1.8 }}
      >
        {book?.summary || "No summary yet."}
      </TextField>
    </Box>
  );
};

export default Summary;
