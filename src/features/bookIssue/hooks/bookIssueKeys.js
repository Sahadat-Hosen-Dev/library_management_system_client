export const bookIssueKeys = {
  all: ["bookIssues"],
  list: (params) => ["bookIssues", "list", params],
  mine: (userId, params) => ["bookIssues", "mine", userId, params],
  detail: (userId, id) => ["bookIssues", "detail", userId, id],
};
