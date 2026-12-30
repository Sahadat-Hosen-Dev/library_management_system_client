import { Box, Button, IconButton, Typography } from "@mui/material";
import React, { useState } from "react";
import ModalUi from "../../../components/shared/ModalUi";
import { Controller, useForm } from "react-hook-form";
import InputField from "../../../components/ui/InputField";
import Grid from "@mui/material/Grid";
import UploadImageButton from "../../../components/ui/UploadImageButton";
import ImageField from "../../../components/ui/ImageField";
import { useUpdateBook } from "../hooks/useBookMutations";
import EditIcon from "@mui/icons-material/Edit";
import SelectField from "../../../components/ui/SelectField";

const EditBookForm = ({ id, book, handleClose }) => {
  const {
    handleSubmit,
    control,
    reset,
    formState: { dirtyFields },
  } = useForm({
    defaultValues: {
      bookName: book?.name ?? "",
      authorName: book?.authorName ?? "",
      summary: book?.summary ?? "",
      inStock: book?.inStock ?? "",
      status: book?.status ?? "",
      bookImage: null,
    },
  });

  const [preview, setPreview] = useState(null);
  const { mutate: editBook, isPending } = useUpdateBook();

  const onSubmit = (data) => {
    const formData = new FormData();
    // Only what was changed is sent, so a stale stock count is never written back
    const changed = (name) => dirtyFields[name] && data[name] !== "";

    changed("bookName") && formData.append("name", data.bookName);
    changed("authorName") && formData.append("authorName", data.authorName);
    changed("summary") && formData.append("summary", data.summary);
    changed("inStock") && formData.append("inStock", data.inStock);
    data.bookImage && formData.append("image", data.bookImage[0]);
    changed("status") && formData.append("status", data.status);

    editBook(
      { id, formData },
      {
        onSuccess: () => {
          handleClose();
          reset();
        },
      },
    );
  };
  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} style={{ maxHeight: "70vh", overflowY: "auto" }}>
        <Typography variant="h6" component="h2" align="center" sx={{ fontWeight: "bold", mb: 2 }}>
          Edit Book
        </Typography>
        <Box sx={{ flexGrow: 1 }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="bookName"
                control={control}
                render={({ field }) => (
                  <InputField size="small" label="Book Name" fullWidth {...field} />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                name="authorName"
                control={control}
                render={({ field }) => (
                  <InputField {...field} label="Author Name" size="small" fullWidth />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Controller
                name="summary"
                control={control}
                render={({ field }) => (
                  <InputField
                    {...field}
                    label="Summary"
                    multiline
                    minRows={3}
                    size="small"
                    fullWidth
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <Controller
                name="inStock"
                control={control}
                render={({ field }) => (
                  <InputField {...field} label="InStock" size="small" fullWidth />
                )}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <SelectField
                    {...field}
                    label="Status"
                    size="small"
                    options={[
                      { label: "available", value: "available" },
                      { label: "out_of_stock", value: "out_of_stock" },
                    ]}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Controller
                name="bookImage"
                control={control}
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
                    Choose Book Image
                  </UploadImageButton>
                )}
              />

              <Box sx={{ mt: 2 }}>
                <ImageField
                  img={preview || book?.image}
                  height="80px"
                  width="80px"
                  rounded="10%"
                ></ImageField>
              </Box>
            </Grid>
          </Grid>
        </Box>

        <Button
          type="submit"
          disabled={isPending}
          variant="contained"
          size="small"
        >
          Submit
        </Button>
      </form>
    </>
  );
};

const EditBook = ({ id, book }) => {
  const [open, setOpen] = useState(false);

  const handleOpen = () => {
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
  };
  return (
    <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
      <IconButton aria-label={`Edit ${book?.name ?? "book"}`} onClick={handleOpen}>
        <EditIcon></EditIcon>
      </IconButton>

      <ModalUi open={open} handleClose={handleClose}>
        <EditBookForm id={id} book={book} handleClose={handleClose}></EditBookForm>
      </ModalUi>
    </Box>
  );
};

export default EditBook;
