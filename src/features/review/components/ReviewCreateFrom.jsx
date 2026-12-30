import { Box, Button, Paper, Typography } from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router";
import InputField from "../../../components/ui/InputField";
import { useCreateReview } from "../hooks/useReviewMutations";
import { useAuthContext } from "../../auth/hooks/useAuthContext";

const ReviewCreateFrom = ({ id }) => {
  const { access_token } = useAuthContext();
  const location = useLocation();
  const navigate = useNavigate();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: { review: "" } });
  const { mutate: createReview, isPending } = useCreateReview();

  const onSubmit = (data) => {
    if (!access_token) {
      navigate("/login", { state: { from: location }, replace: true });
      return;
    }

    createReview({ id, content: data.review }, { onSuccess: () => reset() });
  };

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Controller
          name="review"
          control={control}
          rules={{ required: "This is required" }}
          render={({ field }) => (
            <InputField
              label="Review"
              fullWidth
              multiline
              minRows={2}
              error={!!errors.review}
              helperText={errors.review?.message}
              {...field}
            />
          )}
        />

        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 1.5, gap: 2 }}>
          <Typography variant="body2" color="text.secondary">
            {!access_token && "You will be asked to log in."}
          </Typography>
          <Button type="submit" disabled={isPending} variant="contained">
            Add Review
          </Button>
        </Box>
      </form>
    </Paper>
  );
};

export default ReviewCreateFrom;
