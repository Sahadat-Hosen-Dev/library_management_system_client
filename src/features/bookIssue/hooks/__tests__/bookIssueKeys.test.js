import { describe, it, expect } from "vitest";
import { bookIssueKeys } from "../bookIssueKeys";

describe("bookIssueKeys", () => {
    it("should build every key under the bookIssues key", () => {
        expect(bookIssueKeys.all).toEqual(["bookIssues"]);
        expect(bookIssueKeys.list({ page: 1 })).toEqual(["bookIssues", "list", { page: 1 }]);
        expect(bookIssueKeys.mine("u1", { page: 1 })).toEqual(["bookIssues", "mine", "u1", { page: 1 }]);
        expect(bookIssueKeys.detail("u1", "i1")).toEqual(["bookIssues", "detail", "u1", "i1"]);
    });
});
