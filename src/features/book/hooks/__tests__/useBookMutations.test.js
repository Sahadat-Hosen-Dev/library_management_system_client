import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useApiMutation } from "../../../../hooks/useApiMutation";
import { createBookApi, editBookApi, deleteBookApi } from "../../../../api/bookApi";
import { useCreateBook, useUpdateBook, useDeleteBook } from "../useBookMutations";

vi.mock("../../../../hooks/useApiMutation", () => ({ useApiMutation: vi.fn() }));
vi.mock("../../../../api/bookApi", () => ({
    createBookApi: vi.fn(),
    editBookApi: vi.fn(),
    deleteBookApi: vi.fn(),
}));

describe("useBookMutations", () => {
    beforeEach(() => vi.clearAllMocks());

    it.each([
        ["useCreateBook", useCreateBook, createBookApi, "Book created", "Could not create book"],
        ["useUpdateBook", useUpdateBook, editBookApi, "Book updated", "Could not update book"],
        ["useDeleteBook", useDeleteBook, deleteBookApi, "Book deleted", "Could not delete book"],
    ])("should set up %s and return the mutation", (_, useHook, api, success, failure) => {
        useApiMutation.mockReturnValue("mutation");

        const { result } = renderHook(() => useHook());

        expect(useApiMutation).toHaveBeenCalledWith(api, {
            success,
            failure,
            invalidate: [["books"]],
        });
        expect(result.current).toBe("mutation");
    });
});
