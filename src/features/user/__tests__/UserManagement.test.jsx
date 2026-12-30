import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useUsers } from "../hooks/useUserQueries";
import { UserManagement } from "../UserManagement";

vi.mock("../hooks/useUserQueries", () => ({ useUsers: vi.fn() }));
vi.mock("../components/DashboardStats", () => ({ default: () => <p>stats</p> }));
vi.mock("../components/UserTable", () => ({
    UserTable: ({ users, page, limit }) => <p>table page {page} limit {limit} rows {users.length}</p>,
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

const result = (params, { rows = [{ _id: "u1" }], totalPage = 2, ...rest } = {}) => ({
    isPending: false,
    isError: false,
    isPlaceholderData: false,
    data: { data: rows, pagination: { page: String(params.page), limit: "10", totalPage } },
    ...rest,
});
const mockUsers = (options) => useUsers.mockImplementation((params) => result(params, options));
const lastParams = () => useUsers.mock.lastCall[0];
const goToPageTwo = () => fireEvent.click(screen.getByRole("button", { name: "page 1 of 2" }));
const filterBy = (value) =>
    fireEvent.change(screen.getByRole("combobox", { name: "Filter by role" }), { target: { value } });

describe("UserManagement", () => {
    beforeEach(() => vi.resetAllMocks());

    it("should show loading", () => {
        useUsers.mockReturnValue({ isPending: true });
        render(<UserManagement />);

        expect(screen.getByText("Loading")).toBeInTheDocument();
    });

    it("should show an error when the request fails without data", () => {
        useUsers.mockReturnValue({ isPending: false, isError: true });
        render(<UserManagement />);

        expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    it("should request all users and show the table", () => {
        mockUsers({ totalPage: 1 });
        render(<UserManagement />);

        expect(lastParams()).toEqual({ page: 1, limit: 10, sort_type: "dsc", sort_by: "updatedAt", search: "" });
        expect(screen.getByText("table page 1 limit 10 rows 1")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "User Management" })).toBeInTheDocument();
        expect(screen.getByText("stats")).toBeInTheDocument();
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("should filter by role and return to the first page", () => {
        mockUsers();
        render(<UserManagement />);
        goToPageTwo();
        expect(lastParams().page).toBe(2);

        filterBy("admin");
        expect(lastParams()).toMatchObject({ page: 1, search: "admin" });

        filterBy("all");
        expect(lastParams().search).toBe("");
    });

    it.each([
        ["step back from an emptied page", false, 1],
        ["stay on the page while old data is showing", true, 2],
    ])("should %s", (_, isPlaceholderData, expectedPage) => {
        useUsers.mockImplementation((params) =>
            result(params, params.page === 2 ? { rows: [], isPlaceholderData } : {})
        );
        render(<UserManagement />);

        goToPageTwo();

        expect(lastParams().page).toBe(expectedPage);
    });
});
