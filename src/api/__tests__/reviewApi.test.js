import { describe, it, expect, vi, beforeEach } from "vitest";
import api from "../axios";
import { getReviewById, updateReview, deleteReview, createReview } from "../reviewApi";

vi.mock("../axios", () => ({
    default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

describe("reviewApi", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        Object.values(api).forEach((method) => method.mockResolvedValue({ data: "result" }));
    });

    it("should get the first ten reviews by default", async () => {
        await expect(getReviewById({ id: "b1" })).resolves.toBe("result");

        expect(api.get).toHaveBeenCalledWith("/books/b1/reviews", { params: { page: 1, limit: 10 } });
    });

    it("should get the requested page", async () => {
        await getReviewById({ id: "b1", page: 3, limit: 5 });

        expect(api.get).toHaveBeenCalledWith("/books/b1/reviews", { params: { page: 3, limit: 5 } });
    });

    it("should create a review", async () => {
        await expect(createReview({ id: "b1", content: "Good" })).resolves.toBe("result");

        expect(api.post).toHaveBeenCalledWith("/books/b1/reviews", { content: "Good" });
    });

    it("should update a review", async () => {
        await expect(updateReview({ id: "r1", content: "Better" })).resolves.toBe("result");

        expect(api.patch).toHaveBeenCalledWith("/reviews/r1", { content: "Better", status: undefined });
    });

    it("should delete a review", async () => {
        await expect(deleteReview({ id: "r1" })).resolves.toBe("result");

        expect(api.delete).toHaveBeenCalledWith("/reviews/r1");
    });
});
