import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { getAllBookIssues, getBookIssuesByUserId, getSingleBookIssue } from "../../../../api/bookIssueApi";
import { useAuthContext } from "../../../auth/hooks/useAuthContext";
import { useAllBookIssues, useMyBookIssues, useBookIssue } from "../useBookIssueQueries";

// useQuery hands back its options so they can be checked
vi.mock("@tanstack/react-query", () => ({
    useQuery: (options) => options,
    keepPreviousData: "keepPreviousData",
}));
vi.mock("../../../../api/bookIssueApi", () => ({
    getAllBookIssues: vi.fn(),
    getBookIssuesByUserId: vi.fn(),
    getSingleBookIssue: vi.fn(),
}));
vi.mock("../../../auth/hooks/useAuthContext", () => ({ useAuthContext: vi.fn() }));

const params = { page: 2 };
const run = (useHook) => renderHook(useHook).result.current;

describe("useBookIssueQueries", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        useAuthContext.mockReturnValue({ user: { _id: "u1" } });
    });

    it("should query every book issue and keep previous data", () => {
        const query = run(() => useAllBookIssues(params));
        query.queryFn();

        expect(query.queryKey).toEqual(["bookIssues", "list", params]);
        expect(query.placeholderData).toBe("keepPreviousData");
        expect(getAllBookIssues).toHaveBeenCalledWith({ params });
    });

    it("should query the logged-in user's book issues", () => {
        const query = run(() => useMyBookIssues(params));
        query.queryFn();

        expect(query.queryKey).toEqual(["bookIssues", "mine", "u1", params]);
        expect(query.placeholderData).toBe("keepPreviousData");
        expect(query.enabled).toBe(true);
        expect(getBookIssuesByUserId).toHaveBeenCalledWith({ params, id: "u1" });
    });

    it("should not query the user's book issues without a user", () => {
        useAuthContext.mockReturnValue({ user: null });

        expect(run(() => useMyBookIssues(params)).enabled).toBe(false);
    });

    it("should query one book issue by id", () => {
        const query = run(() => useBookIssue("i1"));
        query.queryFn();

        expect(query.queryKey).toEqual(["bookIssues", "detail", "u1", "i1"]);
        expect(query.enabled).toBe(true);
        expect(getSingleBookIssue).toHaveBeenCalledWith({ id: "i1" });
    });

    it("should not query one book issue without an id", () => {
        expect(run(() => useBookIssue(undefined)).enabled).toBe(false);
    });
});
