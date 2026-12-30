import { describe, it, expect, vi, beforeEach } from "vitest";
import api from "../axios";
import { getBooks, getBookById, deleteBookApi, createBookApi, editBookApi } from "../bookApi";

vi.mock("../axios", () => ({
    default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

describe("bookApi", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        Object.values(api).forEach((method) => method.mockResolvedValue({ data: "result" }));
    });

    it.each([
        ["", undefined],
        ["available", "available"],
    ])("should get the books with search %j", async (search, sent) => {
        await expect(getBooks({ page: 1, search })).resolves.toBe("result");

        expect(api.get).toHaveBeenCalledWith("/books", { params: { page: 1, search: sent } });
    });

    it.each([
        [false, undefined],
        [true, "reviews"],
    ])("should get one book with reviews %s", async (reviews, expand) => {
        await expect(getBookById({ id: "b1", reviews })).resolves.toBe("result");

        expect(api.get).toHaveBeenCalledWith("/books/b1", { params: { expand } });
    });

    it("should delete a book", async () => {
        await expect(deleteBookApi({ id: "b1" })).resolves.toBe("result");

        expect(api.delete).toHaveBeenCalledWith("/books/b1");
    });

    it("should create a book without a time limit", async () => {
        await expect(createBookApi({ formData: "form" })).resolves.toBe("result");

        expect(api.post).toHaveBeenCalledWith("/books", "form", { timeout: 0 });
    });

    it("should edit a book without a time limit", async () => {
        await expect(editBookApi({ id: "b1", formData: "form" })).resolves.toBe("result");

        expect(api.patch).toHaveBeenCalledWith("/books/b1", "form", { timeout: 0 });
    });
});
