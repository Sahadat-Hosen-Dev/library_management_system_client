import api from "./axios";

const createBookIssue = async ({ bookId, status = "pending" }) => {
  const { data } = await api.post("/bookIssues", { bookId, status });
  return data;
};

const getSingleBookIssue = async ({ id }) => {
  const { data } = await api.get(`/bookIssues/${id}?expand=book%2Cauthor`);
  return data;
};

const getBookIssuesByUserId = async ({ params, id }) => {
  const { data } = await api.get(`/users/${id}/bookIssues/`, { params });
  return data;
};

const deleteBookIssueApi = async ({ id }) => {
  const { data } = await api.delete(`/bookIssues/${id}`);
  return data;
};

const getAllBookIssues = async ({ params }) => {
  const { search, ...rest } = params;
  const { data } = await api.get("/bookIssues/", {
    params: { ...rest, search: search || undefined },
  });
  return data;
};

const updateStatusApi = async ({ id, status }) => {
  const { data } = await api.patch(`/bookIssues/${id}`, { status });
  return data;
};

export {
  createBookIssue,
  getSingleBookIssue,
  getBookIssuesByUserId,
  deleteBookIssueApi,
  getAllBookIssues,
  updateStatusApi,
};
