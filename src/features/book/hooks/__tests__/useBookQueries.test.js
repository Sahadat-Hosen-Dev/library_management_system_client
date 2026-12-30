import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { getBooks, getBookById } from "../../../../api/bookApi";
import { useBooks, useBook } from "../useBookQueries";

// useQuery hands back its options so they can be checked
vi.mock("@tanstack/react-query", () => ({
    useQuery: (options) => options,
    keepPreviousData: "keepPreviousData",
}));
vi.mock("../../../../api/bookApi", () => ({ getBooks: vi.fn(), getBookById: vi.fn() }));

describe("useBooks", () => {
    beforeEach(() => vi.clearAllMocks());

    it("should query the list for the params and keep previous data", () => {
        const params = { page: 2 };
        const { result } = renderHook(() => useBooks(params));

        expect(result.current.queryKey).toEqual(["books", "list", params]);
        expect(result.current.placeholderData).toBe("keepPreviousData");
    });

    it("should fetch with the params", () => {
        getBooks.mockReturnValue("books");
        const { result } = renderHook(() => useBooks({ page: 2 }));

        expect(result.current.queryFn()).toBe("books");
        expect(getBooks).toHaveBeenCalledWith({ page: 2 });
    });
});

describe("useBook", () => {
    beforeEach(() => vi.clearAllMocks());

    it("should query and fetch the book by id", () => {
        getBookById.mockReturnValue("book");
        const { result } = renderHook(() => useBook("b1"));

        expect(result.current.queryKey).toEqual(["books", "detail", "b1"]);
        expect(result.current.enabled).toBe(true);
        expect(result.current.queryFn()).toBe("book");
        expect(getBookById).toHaveBeenCalledWith({ id: "b1" });
    });

    it("should be disabled without an id", () => {
        const { result } = renderHook(() => useBook(undefined));

        expect(result.current.enabled).toBe(false);
    });
});
