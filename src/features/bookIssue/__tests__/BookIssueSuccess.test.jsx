import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { useBookIssue } from "../hooks/useBookIssueQueries";
import { BookIssueSuccess } from "../BookIssueSuccess";

vi.mock("../hooks/useBookIssueQueries", () => ({ useBookIssue: vi.fn() }));
vi.mock("../../../components/shared/LoadingUi", () => ({ default: () => <p>Loading</p> }));
vi.mock("../../../components/shared/ShowError", () => ({ default: () => <p role="alert">Error</p> }));

const createdAt = new Date(2026, 2, 15, 12).toISOString();
const bookIssue = {
    data: {
        status: "pending",
        createdAt,
        book: { name: "Dune", authorName: "Herbert", image: "dune.png", createdAt: new Date(2020, 0, 1).toISOString() },
    },
};

const renderSuccess = () =>
    render(
        <MemoryRouter initialEntries={["/bookIssueSuccess/i1"]}>
            <Routes>
                <Route path="/bookIssueSuccess/:id" element={<BookIssueSuccess />} />
            </Routes>
        </MemoryRouter>
    );

describe("BookIssueSuccess", () => {
    beforeEach(() => vi.clearAllMocks());

    it("should show loading", () => {
        useBookIssue.mockReturnValue({ isPending: true });
        renderSuccess();

        expect(screen.getByText("Loading")).toBeInTheDocument();
    });

    it("should show an error when the request fails without data", () => {
        useBookIssue.mockReturnValue({ isPending: false, isError: true });
        renderSuccess();

        expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    it("should not crash when the book is missing", () => {
        useBookIssue.mockReturnValue({ isPending: false, isError: false, data: { data: { status: "pending" } } });
        renderSuccess();

        expect(screen.getByText("Issue Date:").parentElement).toHaveTextContent("N/A");
    });

    it("should show the details of the issue from the route", () => {
        useBookIssue.mockReturnValue({ isPending: false, isError: false, data: bookIssue });
        renderSuccess();

        expect(useBookIssue).toHaveBeenCalledWith("i1");
        expect(screen.getByRole("img", { name: "Dune" })).toHaveAttribute("src", "dune.png");
        expect(screen.getByText("Book Name:").parentElement).toHaveTextContent("Dune");
        expect(screen.getByText("Author Name:").parentElement).toHaveTextContent("Herbert");
        expect(screen.getByText("Issue Date:").parentElement).toHaveTextContent("3-15-2026");
        expect(screen.getByText("Status:").parentElement).toHaveTextContent("Pending");
        expect(screen.getByRole("link", { name: "My issued books" })).toHaveAttribute("href", "/bookIssues");
        expect(screen.getByRole("link", { name: "Back to books" })).toHaveAttribute("href", "/");
    });
});
