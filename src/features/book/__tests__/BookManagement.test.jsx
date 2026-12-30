import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useBooks } from "../hooks/useBookQueries";
import { BookManagement } from "../BookManagement";

vi.mock("../hooks/useBookQueries", () => ({ useBooks: vi.fn() }));
vi.mock("../components/BookLists", () => ({
    default: ({ books }) => <ul>{books.map((book) => <li key={book._id}>{book.name}</li>)}</ul>,
}));
vi.mock("../../../components/shared/SkeletonUi", () => ({ default: () => <p>Skeleton</p> }));
vi.mock("../../../components/shared/ShowError", () => ({ default: () => <p role="alert">Error</p> }));
vi.mock("../../../components/shared/PaginationControlled", () => ({
    default: ({ page, count, handleChange }) => (
        <button onClick={() => handleChange(null, "2")}>page {page} of {count}</button>
    ),
}));

const books = [{ _id: "b1", name: "Dune" }];
const success = (totalPage = 1) => ({
    isPending: false,
    isError: false,
    data: { data: books, pagination: { page: "1", totalPage } },
});

describe("BookManagement", () => {
    beforeEach(() => vi.clearAllMocks());

    it("should request the first page of the newest books", () => {
        useBooks.mockReturnValue(success());
        render(<BookManagement />);

        expect(useBooks).toHaveBeenLastCalledWith({
            page: 1,
            limit: 10,
            sort_type: "dsc",
            sort_by: "createdAt",
            search: "",
        });
    });

    it("should show a skeleton while loading", () => {
        useBooks.mockReturnValue({ isPending: true, isError: false });
        render(<BookManagement />);

        expect(screen.getByText("Skeleton")).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Books" })).not.toBeInTheDocument();
    });

    it("should show an error when the request fails without data", () => {
        useBooks.mockReturnValue({ isPending: false, isError: true });
        render(<BookManagement />);

        expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    it("should keep showing earlier data when a refetch fails", () => {
        useBooks.mockReturnValue({ ...success(), isError: true });
        render(<BookManagement />);

        expect(screen.getByText("Dune")).toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("should pass the books to the list without pagination for one page", () => {
        useBooks.mockReturnValue(success(1));
        render(<BookManagement />);

        expect(screen.getByRole("heading", { name: "Books" })).toBeInTheDocument();
        expect(screen.getByText("Dune")).toBeInTheDocument();
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("should request the chosen page", () => {
        useBooks.mockReturnValue(success(3));
        render(<BookManagement />);

        fireEvent.click(screen.getByRole("button", { name: "page 1 of 3" }));

        expect(useBooks).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }));
    });
});
