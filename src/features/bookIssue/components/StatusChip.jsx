import { Chip } from "@mui/material";
import { statuses } from "./status";

const StatusChip = ({ status }) => {
  const { label, color } = statuses[status] ?? {
    label: status || "N/A",
    color: "default",
  };

  return <Chip label={label} color={color} size="small" />;
};

export default StatusChip;
