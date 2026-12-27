import api from "./axios";

const getReviewById = async ({ id, page = 1, limit = 10 }) => {
  const { data } = await api.get(`/books/${id}/reviews`, {
    params: { page, limit },
  });
  return data;
};

const updateReview = async ({ id, content, status }) => {
  const { data } = await api.patch(`/reviews/${id}`, { content, status });
  return data;
};

const createReview = async ({ id, content }) => {
  const { data } = await api.post(`/books/${id}/reviews`, { content });
  return data;
};

const deleteReview = async ({ id }) => {
  const { data } = await api.delete(`/reviews/${id}`);
  return data;
};

export { getReviewById, updateReview, deleteReview, createReview };
