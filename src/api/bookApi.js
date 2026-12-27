import api from "./axios";

const getBooks = async (params) => {
  const { search, ...rest } = params;
  const { data } = await api.get("/books", {
    params: { ...rest, search: search || undefined },
  });
  return data;
};

const getBookById = async ({ id, reviews }) => {
  const { data } = await api.get(`/books/${id}`, {
    params: { expand: reviews ? "reviews" : undefined },
  });
  return data;
};

const deleteBookApi = async ({ id }) => {
  const { data } = await api.delete(`/books/${id}`);
  return data;
};

const createBookApi = async ({ formData }) => {
  const { data } = await api.post("/books", formData, { timeout: 0 });
  return data;
};

const editBookApi = async ({ id, formData }) => {
  const { data } = await api.patch(`/books/${id}`, formData, { timeout: 0 });
  return data;
};

export { getBooks, getBookById, deleteBookApi, createBookApi, editBookApi };
