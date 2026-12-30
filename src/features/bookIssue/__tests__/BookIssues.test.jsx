import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { useMyBookIssues } from "../hooks/useBookIssueQueries";
import { useDeleteBookIssue } from "../hooks/useBookIssueMutations";
import { BookIssues } from "../BookIssues";

vi.mock("../hooks/useBookIssueQueries", () => ({ useMyBookIssues: vi.fn() }));
vi.mock("../hooks/useBookIssueMutations", () => ({ useDeleteBookIssue: vi.fn() }));
vi.mock("../components/BookIssuesTable", () => ({
    default: ({ bookIssues, page, limit, handleDeleteBookIssue }) => (
        <div>
            <p>table page {page} limit {limit} rows {bookIssues.length}</p>
            <button onClick={() => handleDeleteBookIssue({ id: "i1" })}>delete</button>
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

const deleteBookIssue = vi.fn();

const result = (params, { rows = [{ _id: "i1" }], totalPage = 2, ...rest } = {}) => ({
    isPending: false,
    isError: false,
    isPlaceholderData: false,
    data: { data: rows, pagination: { page: String(params.page), limit: "10", totalPage } },
    ...rest,
});
const mockIssues = (options) =>
    useMyBookIssues.mockImplementation((params) => result(params, options));
const lastParams = () => useMyBookIssues.mock.lastCall[0];
const goToPageTwo = () => fireEvent.click(screen.getByRole("button", { name: "page 1 of 2" }));

describe("BookIssues", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        useDeleteBookIssue.mockReturnValue({ mutate: deleteBookIssue });
    });

    it("should show loading", () => {
        useMyBookIssues.mockReturnValue({ isPending: true });
        render(<BookIssues />);

        expect(screen.getByText("Loading")).toBeInTheDocument();
    });

    it("should show an error when the request fails without data", () => {
        useMyBookIssues.mockReturnValue({ isPending: false, isError: true });
        render(<BookIssues />);

        expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    it("should keep showing earlier data when a refetch fails", () => {
        mockIssues({ isError: true });
        render(<BookIssues />);

        expect(screen.getByText("table page 1 limit 10 rows 1")).toBeInTheDocument();
    });

    it("should request the first page and show the table without pagination", () => {
        mockIssues({ totalPage: 1 });
        render(<BookIssues />);

        expect(lastParams()).toEqual({ page: 1, limit: 10, sort_type: "dsc", sort_by: "updatedAt" });
        expect(screen.getByRole("heading", { name: "Issued Books List" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /^page/ })).not.toBeInTheDocument();
    });

    it("should invite the user to browse when nothing is issued", () => {
        mockIssues({ rows: [], totalPage: 0 });
        render(<BookIssues />, { wrapper: MemoryRouter });

        expect(screen.getByText("You have not issued any books yet")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Browse books" })).toHaveAttribute("href", "/");
        expect(screen.queryByText(/^table page/)).not.toBeInTheDocument();
    });

    it("should give the table the delete action", () => {
        mockIssues();
        render(<BookIssues />);

        fireEvent.click(screen.getByRole("button", { name: "delete" }));

        expect(deleteBookIssue).toHaveBeenCalledWith({ id: "i1" });
    });

    it("should request the chosen page", () => {
        mockIssues();
        render(<BookIssues />);

        goToPageTwo();

        expect(lastParams().page).toBe(2);
    });

    it.each([
        ["step back from an emptied page", false, 1],
        ["stay on the page while old data is showing", true, 2],
    ])("should %s", (_, isPlaceholderData, expectedPage) => {
        useMyBookIssues.mockImplementation((params) =>
            result(params, params.page === 2 ? { rows: [], isPlaceholderData } : {})
        );
        render(<BookIssues />, { wrapper: MemoryRouter });

        goToPageTwo();

        expect(lastParams().page).toBe(expectedPage);
    });
});
