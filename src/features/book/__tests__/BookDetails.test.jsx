import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { useBook } from "../hooks/useBookQueries";
import { BookDetails } from "../BookDetails";

vi.mock("../hooks/useBookQueries", () => ({ useBook: vi.fn() }));
vi.mock("../components/BookSection", () => ({
    default: ({ book }) => <p>section {book.name}</p>,
}));
vi.mock("../../review", () => ({
    ReviewManagement: ({ id }) => <p>reviews for {id}</p>,
}));
vi.mock("../../../components/shared/LoadingUi", () => ({ default: () => <p>Loading</p> }));
vi.mock("../../../components/shared/ShowError", () => ({ default: () => <p role="alert">Error</p> }));

const success = { isPending: false, isError: false, data: { data: { _id: "b1", name: "Dune" } } };

const renderDetails = () =>
    render(
        <MemoryRouter initialEntries={["/bookDetails/b1"]}>
            <Routes>
                <Route path="/bookDetails/:id" element={<BookDetails />} />
            </Routes>
        </MemoryRouter>
    );

describe("BookDetails", () => {
    beforeEach(() => vi.clearAllMocks());

    it("should request the book from the route id", () => {
        useBook.mockReturnValue(success);
        renderDetails();

        expect(useBook).toHaveBeenCalledWith("b1");
    });

    it("should show loading", () => {
        useBook.mockReturnValue({ isPending: true, isError: false });
        renderDetails();

        expect(screen.getByText("Loading")).toBeInTheDocument();
    });

    it("should show an error when the request fails without data", () => {
        useBook.mockReturnValue({ isPending: false, isError: true });
        renderDetails();

        expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    it("should pass the book to the section and its id to the reviews", () => {
        useBook.mockReturnValue(success);
        renderDetails();

        expect(screen.getByText("section Dune")).toBeInTheDocument();
        expect(screen.getByText("reviews for b1")).toBeInTheDocument();
    });

    it("should link back to the books", () => {
        useBook.mockReturnValue(success);
        renderDetails();

        expect(screen.getByRole("link", { name: "Back to books" })).toHaveAttribute("href", "/");
    });

    it("should keep showing earlier data when a refetch fails", () => {
        useBook.mockReturnValue({ ...success, isError: true });
        renderDetails();

        expect(screen.getByText("section Dune")).toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
});
