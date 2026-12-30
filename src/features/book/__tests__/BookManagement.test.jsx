import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useBooks } from "../hooks/useBookQueries";
import { BookManagement } from "../BookManagement";

vi.mock("../hooks/useBookQueries", () => ({ useBooks: vi.fn() }));
// no waiting here: the delay has its own test
vi.mock("../hooks/useDebouncedValue", () => ({ useDebouncedValue: (value) => value }));
vi.mock("../components/BookLists", () => ({
    default: ({ books }) => <ul>{books.map((book) => <li key={book._id}>{book.name}</li>)}</ul>,
}));
vi.mock("../components/BookFilters", () => ({
    default: ({ text, status, onTextChange, onStatusChange }) => (
        <>
            <input aria-label="search" value={text} onChange={(e) => onTextChange(e.target.value)} />
            <button onClick={() => onStatusChange("available")}>available</button>
            <p>chip {String(status)}</p>
        </>
    ),
}));
vi.mock("../components/BookCardSkeleton", () => ({ default: () => <p>Skeleton</p> }));
vi.mock("../../../components/shared/ShowError", () => ({ default: () => <p role="alert">Error</p> }));
vi.mock("../../../components/shared/PaginationControlled", () => ({
    default: ({ page, count, handleChange }) => (
        <button onClick={() => handleChange(null, "2")}>page {page} of {count}</button>
    ),
}));

const books = [{ _id: "b1", name: "Dune" }];
const success = (totalPage = 1, totalItems = 1) => ({
    isPending: false,
    isError: false,
    data: { data: books, pagination: { page: "1", totalPage, totalItems } },
});
const lastParams = () => useBooks.mock.lastCall[0];
const type = (value) => fireEvent.change(screen.getByRole("textbox", { name: "search" }), { target: { value } });
const chooseAvailable = () => fireEvent.click(screen.getByRole("button", { name: "available" }));
const nextPage = () => fireEvent.click(screen.getByRole("button", { name: "page 1 of 3" }));

describe("BookManagement", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        useBooks.mockReturnValue(success());
    });

    it("should request the first page of the newest books", () => {
        render(<BookManagement />);

        expect(lastParams()).toEqual({
            page: 1,
            limit: 10,
            sort_type: "dsc",
            sort_by: "createdAt",
            search: "",
        });
    });

    it("should show placeholders while loading, with the filters in place", () => {
        useBooks.mockReturnValue({ isPending: true, isError: false });
        render(<BookManagement />);

        expect(screen.getByText("Skeleton")).toBeInTheDocument();
        expect(screen.getByRole("textbox", { name: "search" })).toBeInTheDocument();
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

    it("should show the books and their number", () => {
        useBooks.mockReturnValue(success(1, 13));
        render(<BookManagement />);

        expect(screen.getByRole("heading", { name: "Books" })).toBeInTheDocument();
        expect(screen.getByText("Dune")).toBeInTheDocument();
        expect(screen.getByText("13 books")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /page/ })).not.toBeInTheDocument();
    });

    it("should search for the typed text and unselect the chips", () => {
        render(<BookManagement />);

        type(" dune ");

        expect(lastParams().search).toBe("dune");
        expect(screen.getByText("chip null")).toBeInTheDocument();
    });

    it("should filter by status and clear the text", () => {
        render(<BookManagement />);
        type("dune");

        chooseAvailable();

        expect(lastParams().search).toBe("available");
        expect(screen.getByRole("textbox", { name: "search" })).toHaveValue("");
        expect(screen.getByText("chip available")).toBeInTheDocument();
    });

    it("should request the chosen page", () => {
        useBooks.mockReturnValue(success(3));
        render(<BookManagement />);

        nextPage();

        expect(lastParams().page).toBe(2);
    });

    it.each([
        ["typing", () => type("dune")],
        ["choosing a status", chooseAvailable],
    ])("should go back to the first page after %s", (name, action) => {
        useBooks.mockReturnValue(success(3));
        render(<BookManagement />);
        nextPage();

        action();

        expect(lastParams().page).toBe(1);
    });
});
