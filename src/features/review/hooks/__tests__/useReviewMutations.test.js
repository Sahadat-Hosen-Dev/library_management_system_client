import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useApiMutation } from "../../../../hooks/useApiMutation";
import { createReview, updateReview, deleteReview } from "../../../../api/reviewApi";
import { useCreateReview, useUpdateReview, useDeleteReview } from "../useReviewMutations";

vi.mock("../../../../hooks/useApiMutation", () => ({ useApiMutation: vi.fn() }));
vi.mock("../../../../api/reviewApi", () => ({
    createReview: vi.fn(),
    updateReview: vi.fn(),
    deleteReview: vi.fn(),
}));

describe("useReviewMutations", () => {
    beforeEach(() => vi.clearAllMocks());

    it.each([
        ["useCreateReview", useCreateReview, createReview, "Review added", "Could not add review"],
        ["useUpdateReview", useUpdateReview, updateReview, "Review updated", "Could not update review"],
        ["useDeleteReview", useDeleteReview, deleteReview, "Review deleted", "Could not delete review"],
    ])("should set up %s and return the mutation", (_, useHook, api, success, failure) => {
        useApiMutation.mockReturnValue("mutation");

        const { result } = renderHook(() => useHook());

        expect(useApiMutation).toHaveBeenCalledWith(api, {
            success,
            failure,
            invalidate: [["reviews"]],
        });
        expect(result.current).toBe("mutation");
    });
});
