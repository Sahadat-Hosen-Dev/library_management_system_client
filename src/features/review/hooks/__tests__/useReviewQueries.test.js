import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { getReviewById } from "../../../../api/reviewApi";
import { useReviews } from "../useReviewQueries";

// useQuery hands back its options so they can be checked
vi.mock("@tanstack/react-query", () => ({
    useQuery: (options) => options,
    keepPreviousData: "keepPreviousData",
}));
vi.mock("../../../../api/reviewApi", () => ({ getReviewById: vi.fn() }));

describe("useReviews", () => {
    beforeEach(() => vi.clearAllMocks());

    it("should query the book's reviews and keep previous data", () => {
        const { result } = renderHook(() => useReviews("b1", { page: 2, limit: 10 }));
        result.current.queryFn();

        expect(result.current.queryKey).toEqual(["reviews", "list", "b1", { page: 2, limit: 10 }]);
        expect(result.current.placeholderData).toBe("keepPreviousData");
        expect(result.current.enabled).toBe(true);
        expect(getReviewById).toHaveBeenCalledWith({ id: "b1", page: 2, limit: 10 });
    });

    it("should be disabled without a book id", () => {
        const { result } = renderHook(() => useReviews(undefined, {}));

        expect(result.current.enabled).toBe(false);
    });
});
