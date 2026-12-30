import { Controller, useForm } from "react-hook-form";
import { Box } from "@mui/material";
import Grid from "@mui/material/Grid";
import InputField from "../../../components/ui/InputField";
import ButtonField from "../../../components/ui/ButtonField";
import { useUpdateProfile } from "../hooks/useProfileMutations";

// the names are the ones the API expects
const fields = [
  { name: "username", label: "Username" },
  { name: "firstName", label: "First Name" },
  { name: "lastName", label: "Last Name" },
  { name: "phone", label: "Phone" },
  { name: "city", label: "City" },
  { name: "village", label: "Village" },
  { name: "dateOfBirth", label: "Date of Birth", type: "date" },
];

const UpdateProfileForm = ({ profile, handleClose }) => {
  const details = profile?.profile;
  const {
    handleSubmit,
    control,
    reset,
    formState: { dirtyFields },
  } = useForm({
    defaultValues: {
      username: profile?.username ?? "",
      firstName: details?.firstName ?? "",
      lastName: details?.lastName ?? "",
      phone: details?.phone ?? "",
      city: details?.city ?? "",
      village: details?.village ?? "",
      // a date input only accepts yyyy-mm-dd
      dateOfBirth: details?.dateOfBirth?.slice(0, 10) ?? "",
    },
  });
  const { mutate: updateProfile, isPending } = useUpdateProfile();

  const onSubmit = (data) => {
    const formData = new FormData();

    // only what the user changed is sent
    for (const key in dirtyFields) {
      formData.append(key, data[key]);
    }

    updateProfile(
      { formData },
      {
        onSuccess: () => {
          reset();
          handleClose();
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Grid container spacing={2} sx={{ mt: 2 }}>
        {fields.map(({ name, label, type = "text" }) => (
          <Grid key={name} size={{ xs: 12, sm: name === "dateOfBirth" ? 12 : 6 }}>
            <Controller
              name={name}
              control={control}
              render={({ field }) => (
                <InputField
                  {...field}
                  label={label}
                  type={type}
                  size="small"
                  fullWidth
                  // a date input shows its own placeholder, so the label stays above it
                  slotProps={type === "date" ? { inputLabel: { shrink: true } } : undefined}
                />
              )}
            />
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 3, textAlign: "center" }}>
        <ButtonField color="primary" disabled={isPending}>
          Save changes
        </ButtonField>
      </Box>
    </form>
  );
};

export default UpdateProfileForm;
