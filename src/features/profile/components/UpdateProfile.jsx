import { Box, Typography } from "@mui/material";
import UpdateProfileForm from "./UpdateProfileForm";

const UpdateProfile = ({ profile, handleClose }) => {
  return (
    // scrolls inside the pop-up when the screen is short
    <Box sx={{ maxHeight: "70vh", overflowY: "auto", pr: 0.5 }}>
      <Typography variant="h6" component="h2" align="center" sx={{ fontWeight: "bold" }}>
        Update your profile
      </Typography>
      <UpdateProfileForm profile={profile} handleClose={handleClose}></UpdateProfileForm>
    </Box>
  );
};

export default UpdateProfile;
