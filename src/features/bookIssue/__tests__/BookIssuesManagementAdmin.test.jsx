import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useAllBookIssues } from "../hooks/useBookIssueQueries";
import { useDeleteBookIssue } from "../hooks/useBookIssueMutations";
import { BookIssuesManagementAdmin } from "../BookIssuesManagementAdmin";

vi.mock("../hooks/useBookIssueQueries", () => ({ useAllBookIssues: vi.fn() }));
vi.mock("../hooks/useBookIssueMutations", () => ({ useDeleteBookIssue: vi.fn() }));
vi.mock("../components/BookIssuesTable", () => ({
    default: ({ role, bookIssues, page, limit, handleDeleteBookIssue }) => (
        <div>
            <p>{role} table page {page} limit {limit} rows {bookIssues.length}</p>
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
vi.mock("../../../components/ui/SelectField", () => ({
    default: ({ label, value, onChange, options }) => (
        <select aria-label={label} value={value} onChange={onChange}>
            {options.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
            ))}
        </select>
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
    useAllBookIssues.mockImplementation((params) => result(params, options));
const lastParams = () => useAllBookIssues.mock.lastCall[0];
const goToPageTwo = () => fireEvent.click(screen.getByRole("button", { name: "page 1 of 2" }));
const filterBy = (value) =>
    fireEvent.change(screen.getByRole("combobox", { name: "Filter by status" }), { target: { value } });

describe("BookIssuesManagementAdmin", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        useDeleteBookIssue.mockReturnValue({ mutate: deleteBookIssue });
    });

    it("should show loading", () => {
        useAllBookIssues.mockReturnValue({ isPending: true });
        render(<BookIssuesManagementAdmin />);

        expect(screen.getByText("Loading")).toBeInTheDocument();
    });

    it("should show an error when the request fails without data", () => {
        useAllBookIssues.mockReturnValue({ isPending: false, isError: true });
        render(<BookIssuesManagementAdmin />);

        expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    it("should request all issues and show the admin table", () => {
        mockIssues({ totalPage: 1 });
        render(<BookIssuesManagementAdmin />);

        expect(lastParams()).toEqual({ page: 1, limit: 10, sort_type: "dsc", sort_by: "updatedAt", search: "" });
        expect(screen.getByText("admin table page 1 limit 10 rows 1")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /^page/ })).not.toBeInTheDocument();
    });

    it("should give the table the delete action", () => {
        mockIssues();
        render(<BookIssuesManagementAdmin />);

        fireEvent.click(screen.getByRole("button", { name: "delete" }));

        expect(deleteBookIssue).toHaveBeenCalledWith({ id: "i1" });
    });

    it("should filter by status and return to the first page", () => {
        mockIssues();
        render(<BookIssuesManagementAdmin />);
        goToPageTwo();
        expect(lastParams().page).toBe(2);

        filterBy("overdue");
        expect(lastParams()).toMatchObject({ page: 1, search: "overdue" });

        filterBy("all");
        expect(lastParams().search).toBe("");
    });

    it.each([
        ["step back from an emptied page", false, 1],
        ["stay on the page while old data is showing", true, 2],
    ])("should %s", (_, isPlaceholderData, expectedPage) => {
        useAllBookIssues.mockImplementation((params) =>
            result(params, params.page === 2 ? { rows: [], isPlaceholderData } : {})
        );
        render(<BookIssuesManagementAdmin />);

        goToPageTwo();

        expect(lastParams().page).toBe(expectedPage);
    });
});
