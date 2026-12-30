import { describe, it, expect, vi, beforeEach } from "vitest";
import api from "../axios";
import {
    createBookIssue,
    getSingleBookIssue,
    getBookIssuesByUserId,
    deleteBookIssueApi,
    getAllBookIssues,
    updateStatusApi,
} from "../bookIssueApi";

vi.mock("../axios", () => ({
    default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

describe("bookIssueApi", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        Object.values(api).forEach((method) => method.mockResolvedValue({ data: "result" }));
    });

    it("should create a pending book issue", async () => {
        await expect(createBookIssue({ bookId: "b1" })).resolves.toBe("result");

        expect(api.post).toHaveBeenCalledWith("/bookIssues", { bookId: "b1", status: "pending" });
    });

    it("should get one book issue with its book", async () => {
        await expect(getSingleBookIssue({ id: "i1" })).resolves.toBe("result");

        expect(api.get).toHaveBeenCalledWith("/bookIssues/i1?expand=book%2Cauthor");
    });

    it("should get a user's book issues", async () => {
        await expect(getBookIssuesByUserId({ id: "u1", params: { page: 2 } })).resolves.toBe("result");

        expect(api.get).toHaveBeenCalledWith("/users/u1/bookIssues/", { params: { page: 2 } });
    });

    it.each([
        ["", undefined],
        ["overdue", "overdue"],
    ])("should get all book issues with search %j", async (search, sent) => {
        await expect(getAllBookIssues({ params: { page: 1, search } })).resolves.toBe("result");

        expect(api.get).toHaveBeenCalledWith("/bookIssues/", { params: { page: 1, search: sent } });
    });

    it("should update the status", async () => {
        await expect(updateStatusApi({ id: "i1", status: "returned" })).resolves.toBe("result");

        expect(api.patch).toHaveBeenCalledWith("/bookIssues/i1", { status: "returned" });
    });

    it("should delete a book issue", async () => {
        await expect(deleteBookIssueApi({ id: "i1" })).resolves.toBe("result");

        expect(api.delete).toHaveBeenCalledWith("/bookIssues/i1");
    });
});
