import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useApiMutation } from "../../../../hooks/useApiMutation";
import { createBookIssue, updateStatusApi, deleteBookIssueApi } from "../../../../api/bookIssueApi";
import { useCreateBookIssue, useUpdateBookIssueStatus, useDeleteBookIssue } from "../useBookIssueMutations";

vi.mock("../../../../hooks/useApiMutation", () => ({ useApiMutation: vi.fn() }));
vi.mock("../../../../api/bookIssueApi", () => ({
    createBookIssue: vi.fn(),
    updateStatusApi: vi.fn(),
    deleteBookIssueApi: vi.fn(),
}));

describe("useBookIssueMutations", () => {
    beforeEach(() => vi.clearAllMocks());

    it.each([
        ["useCreateBookIssue", useCreateBookIssue, createBookIssue, "Book issued", "Could not issue book"],
        ["useUpdateBookIssueStatus", useUpdateBookIssueStatus, updateStatusApi, "Status updated", "Could not update status"],
        ["useDeleteBookIssue", useDeleteBookIssue, deleteBookIssueApi, "Book issue deleted", "Could not delete book issue"],
    ])("should set up %s and return the mutation", (_, useHook, api, success, failure) => {
        useApiMutation.mockReturnValue("mutation");

        const { result } = renderHook(() => useHook());

        expect(useApiMutation).toHaveBeenCalledWith(api, {
            success,
            failure,
            invalidate: [["bookIssues"], ["books"]],
        });
        expect(result.current).toBe("mutation");
    });
});
