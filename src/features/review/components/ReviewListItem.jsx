import { useState } from "react";
import { Avatar, Box, Paper, Typography } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { Controller, useForm } from "react-hook-form";
import { format } from "date-fns";
import TextField from "../../../components/ui/TextField";
import IconButtonField from "../../../components/ui/IconButtonField";
import InputField from "../../../components/ui/InputField";
import ButtonField from "../../../components/ui/ButtonField";
import ModalUi from "../../../components/shared/ModalUi";
import ConfirmDialog from "../../../components/shared/ConfirmDialog";
import { useDeleteReview, useUpdateReview } from "../hooks/useReviewMutations";
import { useAuthContext } from "../../auth/hooks/useAuthContext";

const EditReview = ({ id, content, handleClose }) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { review: content ?? "" } });
  const { mutate: update, isPending } = useUpdateReview();

  const onSubmit = (data) => {
    update({ id, content: data.review }, { onSuccess: handleClose });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Typography variant="h6" align="center" sx={{ mb: 2 }}>
        Edit your review
      </Typography>
      <Controller
        name="review"
        control={control}
        rules={{ required: "This is required" }}
        render={({ field }) => (
          <InputField
            label="Review"
            fullWidth
            multiline
            minRows={3}
            error={!!errors.review}
            helperText={errors.review?.message}
            {...field}
          />
        )}
      />
      <Box sx={{ mt: 2, textAlign: "center" }}>
        <ButtonField color="primary" disabled={isPending}>
          Save
        </ButtonField>
      </Box>
    </form>
  );
};

const ReviewListItem = ({ review }) => {
  const { user: currentUser } = useAuthContext();
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const { mutate: deleteReview } = useDeleteReview();
  const handleClose = () => setOpen(false);

  const author = review.user;
  const authorName =
    author?.username ||
    [author?.profile?.firstName, author?.profile?.lastName].filter(Boolean).join(" ") ||
    "Deleted user";

  return (
    <Paper variant="outlined" sx={{ display: "flex", gap: 2, p: 2, borderRadius: 3 }}>
      <Avatar src={author?.profile?.avator} alt={authorName} sx={{ bgcolor: "#6fc7cc" }} />

      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <TextField variant="subtitle1" sx={{ fontWeight: "bold", mb: 0 }}>
          {authorName}
        </TextField>
        <Typography variant="caption" color="text.secondary">
          {format(new Date(review.createdAt), "M/d/yyyy h:mm a")}
        </Typography>
        <TextField variant="body1" sx={{ mt: 1, mb: 0, whiteSpace: "pre-line", overflowWrap: "anywhere" }}>
          {review.content}
        </TextField>
      </Box>

      {author && currentUser?._id === author._id && (
        <Box sx={{ display: "flex", alignItems: "flex-start" }}>
          <IconButtonField label="Edit review" handleOnClick={() => setOpen(true)}>
            <EditIcon />
          </IconButtonField>
          <IconButtonField label="Delete review" color="warning" handleOnClick={() => setConfirming(true)}>
            <DeleteIcon />
          </IconButtonField>
          <ModalUi open={open} handleClose={handleClose}>
            <EditReview id={review._id} content={review.content} handleClose={handleClose} />
          </ModalUi>
          <ConfirmDialog
            open={confirming}
            message="Delete this review?"
            onConfirm={() => deleteReview({ id: review._id })}
            handleClose={() => setConfirming(false)}
          />
        </Box>
      )}
    </Paper>
  );
};

export default ReviewListItem;
