export const bookKeys = {
  all: ["books"],
  list: (params) => ["books", "list", params],
  detail: (id) => ["books", "detail", id],
};
