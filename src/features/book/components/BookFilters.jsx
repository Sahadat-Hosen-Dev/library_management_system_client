import { Box, Chip, InputAdornment, TextField } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";

const options = [
  { value: "all", label: "All" },
  { value: "available", label: "Available" },
  { value: "out_of_stock", label: "Out of stock" },
];

const BookFilters = ({ text, status, onTextChange, onStatusChange }) => (
  <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
    <TextField
      value={text}
      onChange={(event) => onTextChange(event.target.value)}
      type="search"
      placeholder="Search by book or author"
      slotProps={{
        htmlInput: { "aria-label": "Search books" },
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
          sx: { borderRadius: 8, bgcolor: "background.paper" },
        },
      }}
      sx={{ width: "100%", maxWidth: 520 }}
    />

    <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 1 }}>
      {options.map(({ value, label }) => {
        const selected = status === value;
        return (
          <Chip
            key={value}
            label={label}
            aria-pressed={selected}
            color={selected ? "primary" : "default"}
            variant={selected ? "filled" : "outlined"}
            onClick={() => onStatusChange(value)}
          />
        );
      })}
    </Box>
  </Box>
);

export default BookFilters;
