import { useState } from "react";
import { Avatar, Box, Button, Paper, Typography } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import BadgeIcon from "@mui/icons-material/Badge";
import CakeIcon from "@mui/icons-material/Cake";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import HomeIcon from "@mui/icons-material/Home";
import PhoneIcon from "@mui/icons-material/Phone";
import { Controller, useForm } from "react-hook-form";
import { format, isValid, parseISO } from "date-fns";
import { toast } from "react-toastify";
import { useProfile } from "./hooks/useProfileQueries";
import { useUpdateProfile } from "./hooks/useProfileMutations";
import ModalUi from "../../components/shared/ModalUi";
import LoadingUi from "../../components/shared/LoadingUi";
import ShowError from "../../components/shared/ShowError";
import UpdateProfile from "./components/UpdateProfile";
import UploadImageButton from "../../components/ui/UploadImageButton";

// The day part only, so no time zone can move a birthday
const formatDate = (value) => {
  if (!value) return value;
  const date = parseISO(value.slice(0, 10));
  return isValid(date) ? format(date, "d MMMM yyyy") : value;
};

const Detail = ({ icon, label, value }) => (
  <Box sx={{ display: "flex", gap: 2, p: 2, borderRadius: 2, bgcolor: "#eef8f9" }}>
    <Box aria-hidden sx={{ color: "primary.main" }}>
      {icon}
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary" component="p">
        {label}
      </Typography>
      <Typography sx={{ overflowWrap: "anywhere" }}>{value || "N/A"}</Typography>
    </Box>
  </Box>
);

export const ProfileManagement = () => {
  const { data: profileData, isPending, isError } = useProfile();
  const { mutate: uploadProfileImage, isPending: isUploading } = useUpdateProfile();
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(null);

  const { control, handleSubmit } = useForm();

  if (isPending) return <LoadingUi />;
  if (isError && !profileData) return <ShowError />;

  const user = profileData?.data;
  const details = user?.profile;
  const fullName = [details?.firstName, details?.lastName].filter(Boolean).join(" ");

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const onSubmit = (data) => {
    const file = data.profile?.[0];
    if (!file) return toast.error("Choose an image first");

    const formData = new FormData();
    formData.append("avator", file);
    uploadProfileImage({ formData });
  };

  return (
    <Box sx={{ pt: 12, pb: 6, px: 2, maxWidth: 900, mx: "auto" }}>
      <Paper elevation={3} sx={{ borderRadius: 4, overflow: "hidden" }}>
        <Box sx={{ height: 110, background: "linear-gradient(135deg, #a6e4e7 0%, #ebcbae 100%)" }} />

        <Box sx={{ px: 3, pb: 3, textAlign: "center" }}>
          <Avatar
            src={preview || details?.avator}
            alt={user?.username}
            sx={{ width: 140, height: 140, mx: "auto", mt: -9, border: "4px solid white", fontSize: 56 }}
          />
          <Typography variant="h4" component="h1" sx={{ fontWeight: "bold", mt: 1 }}>
            {fullName || user?.username}
          </Typography>
          <Typography color="text.secondary">{user?.email}</Typography>

          <form onSubmit={handleSubmit(onSubmit)}>
            <Box sx={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 1.5, mt: 2 }}>
              <Controller
                name="profile"
                control={control}
                defaultValue={null}
                render={({ field }) => (
                  <UploadImageButton
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        field.onChange(e.target.files);
                        setPreview(URL.createObjectURL(file));
                      }
                    }}
                  >
                    Choose Image
                  </UploadImageButton>
                )}
              />
              <Button variant="outlined" type="submit" disabled={isUploading}>
                Upload Image
              </Button>
            </Box>
          </form>
        </Box>
      </Paper>

      <Paper elevation={3} sx={{ borderRadius: 4, p: { xs: 2, sm: 4 }, mt: 3 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1, mb: 2 }}>
          <Typography variant="h6" component="h2" sx={{ fontWeight: "bold" }}>
            Profile Information
          </Typography>
          <Button onClick={handleOpen} variant="contained">
            Edit Profile
          </Button>
        </Box>

        <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
          <Detail icon={<PersonIcon />} label="Username" value={user?.username} />
          <Detail icon={<EmailIcon />} label="Email" value={user?.email} />
          <Detail icon={<BadgeIcon />} label="First Name" value={details?.firstName} />
          <Detail icon={<BadgeIcon />} label="Last Name" value={details?.lastName} />
          <Detail icon={<CakeIcon />} label="Date of Birth" value={formatDate(details?.dateOfBirth)} />
          <Detail icon={<LocationCityIcon />} label="City" value={details?.city} />
          <Detail icon={<HomeIcon />} label="Village" value={details?.village} />
          <Detail icon={<PhoneIcon />} label="Phone" value={details?.phone} />
        </Box>
      </Paper>

      <ModalUi open={open} handleClose={handleClose}>
        <UpdateProfile profile={user} handleClose={handleClose} />
      </ModalUi>
    </Box>
  );
};

ProfileManagement.displayName = "ProfileManagement";
