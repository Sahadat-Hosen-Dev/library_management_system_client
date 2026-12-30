import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useBooks } from "../hooks/useBookQueries";
import { AdminBookManagement } from "../AdminBookManagement";

vi.mock("../hooks/useBookQueries", () => ({ useBooks: vi.fn() }));
// no waiting here: the delay has its own test
vi.mock("../hooks/useDebouncedValue", () => ({ useDebouncedValue: (value) => value }));
vi.mock("../components/CreateBook", () => ({ default: () => <p>Create book</p> }));
vi.mock("../components/BooksTable", () => ({
    BooksTable: ({ books, page, limit, onDeleted }) => (
        <div>
            <p>table page {page} limit {limit}</p>
            {books.map((book) => <p key={book._id}>{book.name}</p>)}
            <button onClick={onDeleted}>deleted</button>
        </div>
    ),
}));
vi.mock("../../../components/shared/LoadingUi", () => ({ default: () => <p>Loading</p> }));
vi.mock("../../../components/shared/ShowError", () => ({ default: () => <p role="alert">Error</p> }));
vi.mock("../../../components/shared/PaginationControlled", () => ({
    default: ({ page, count, handleChange }) => (
        <button onClick={() => handleChange(null, "2")}>page {page} of {count}</button>
    ),
}));
vi.mock("../../../components/ui/SelectField", () => ({
    default: ({ label, value, onChange, options }) => (
        <select aria-label={label} value={value} onChange={onChange}>
            {options.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
            ))}
        </select>
    ),
}));

const oneBook = [{ _id: "b1", name: "Dune" }];
const twoBooks = [...oneBook, { _id: "b2", name: "Emma" }];

// the returned page follows the requested one, like the server
const mockBooks = ({ books = oneBook, totalPage = 2 } = {}) =>
    useBooks.mockImplementation((params) => ({
        isPending: false,
        isError: false,
        data: { data: books, pagination: { page: String(params.page), limit: "10", totalPage } },
    }));

const lastParams = () => useBooks.mock.lastCall[0];
const goToPageTwo = () => fireEvent.click(screen.getByRole("button", { name: "page 1 of 2" }));
const filterBy = (value) =>
    fireEvent.change(screen.getByRole("combobox", { name: "Filter by status" }), { target: { value } });

describe("AdminBookManagement", () => {
    beforeEach(() => vi.clearAllMocks());

    it("should show loading", () => {
        useBooks.mockReturnValue({ isPending: true, isError: false });
        render(<AdminBookManagement />);

        expect(screen.getByText("Loading")).toBeInTheDocument();
    });

    it("should show an error when the request fails without data", () => {
        useBooks.mockReturnValue({ isPending: false, isError: true });
        render(<AdminBookManagement />);

        expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    it("should request the first page of all books", () => {
        mockBooks();
        render(<AdminBookManagement />);

        expect(lastParams()).toEqual({
            page: 1,
            limit: 10,
            sort_type: "dsc",
            sort_by: "createdAt",
            search: "",
        });
    });

    it("should show the create button and pass the books to the table", () => {
        mockBooks({ totalPage: 1 });
        render(<AdminBookManagement />);

        expect(screen.getByText("Create book")).toBeInTheDocument();
        expect(screen.getByText("table page 1 limit 10")).toBeInTheDocument();
        expect(screen.getByText("Dune")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /^page/ })).not.toBeInTheDocument();
    });

    it("should request the chosen page", () => {
        mockBooks();
        render(<AdminBookManagement />);

        goToPageTwo();

        expect(lastParams().page).toBe(2);
    });

    it("should filter by status and return to the first page", () => {
        mockBooks();
        render(<AdminBookManagement />);
        goToPageTwo();

        filterBy("out_of_stock");
        expect(lastParams()).toMatchObject({ page: 1, search: "out_of_stock" });

        filterBy("all");
        expect(lastParams().search).toBe("");
    });

    it("should search by the typed text, and drop it when a status is chosen", () => {
        mockBooks();
        render(<AdminBookManagement />);
        goToPageTwo();
        filterBy("available");
        const search = screen.getByRole("searchbox", { name: "Search books" });

        fireEvent.change(search, { target: { value: " dune " } });
        expect(lastParams()).toMatchObject({ page: 1, search: "dune" });
        expect(screen.getByRole("combobox", { name: "Filter by status" })).toHaveValue("all");

        filterBy("out_of_stock");
        expect(lastParams().search).toBe("out_of_stock");
        expect(search).toHaveValue("");
    });

    it("should step back a page when its only book is deleted", () => {
        mockBooks();
        render(<AdminBookManagement />);
        goToPageTwo();

        fireEvent.click(screen.getByRole("button", { name: "deleted" }));

        expect(lastParams().page).toBe(1);
    });

    it("should stay on the page when other books remain on it", () => {
        mockBooks({ books: twoBooks });
        render(<AdminBookManagement />);
        goToPageTwo();

        fireEvent.click(screen.getByRole("button", { name: "deleted" }));

        expect(lastParams().page).toBe(2);
    });

    it("should stay on the first page when its only book is deleted", () => {
        mockBooks();
        render(<AdminBookManagement />);

        fireEvent.click(screen.getByRole("button", { name: "deleted" }));

        expect(lastParams().page).toBe(1);
    });
});
