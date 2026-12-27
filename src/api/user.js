import api from "./axios";

const getUserProfile = async ({ id }) => {
  const { data } = await api.get(`/users/${id}`);
  return data;
};

const updateProfileApi = async ({ formData, id }) => {
  const { data } = await api.patch(`/users/${id}`, formData, { timeout: 0 });
  return data;
};

const getAllUsers = async ({ params }) => {
  const { search, ...rest } = params;
  const { data } = await api.get("/users", {
    params: { ...rest, search: search || undefined },
  });
  return data;
};

const deleteUserApi = async ({ id }) => {
  const { data } = await api.delete(`/users/${id}`);
  return data;
};

export { getUserProfile, updateProfileApi, getAllUsers, deleteUserApi };
