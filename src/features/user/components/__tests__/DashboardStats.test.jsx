import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { useUsers } from "../../hooks/useUserQueries";
import { useBooks } from "../../../book/hooks/useBookQueries";
import { useAllBookIssues } from "../../../bookIssue/hooks/useBookIssueQueries";
import DashboardStats from "../DashboardStats";

vi.mock("../../hooks/useUserQueries", () => ({ useUsers: vi.fn() }));
vi.mock("../../../book/hooks/useBookQueries", () => ({ useBooks: vi.fn() }));
vi.mock("../../../bookIssue/hooks/useBookIssueQueries", () => ({ useAllBookIssues: vi.fn() }));

const total = (totalItems) => ({ isPending: false, data: { pagination: { totalItems } } });
const card = (label) => screen.getByRole("link", { name: new RegExp(label) });
const renderStats = () => render(<DashboardStats />, { wrapper: MemoryRouter });

describe("DashboardStats", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        useUsers.mockReturnValue(total(12));
        useBooks.mockReturnValue(total(13));
        useAllBookIssues.mockImplementation((params) => total(params.search ? 2 : 7));
    });

    it("should show each total and link to its section", () => {
        renderStats();

        expect(card("Total users")).toHaveTextContent("12");
        expect(card("Total books")).toHaveTextContent("13");
        expect(card("Book issues")).toHaveTextContent("7");
        expect(card("Pending requests")).toHaveTextContent("2");
        expect(card("Total books")).toHaveAttribute("href", "/admin/book_management");
    });

    it("should ask for one row only", () => {
        renderStats();

        expect(useUsers).toHaveBeenCalledWith({ page: 1, limit: 1 });
        expect(useAllBookIssues).toHaveBeenCalledWith({ page: 1, limit: 1, search: "pending" });
    });

    it("should show 0 for a 404 and a dash for an unknown total", () => {
        useUsers.mockReturnValue({ isPending: false, error: { response: { status: 404 } } });
        useBooks.mockReturnValue({ isPending: false, error: { response: { status: 500 } } });
        renderStats();

        expect(card("Total users")).toHaveTextContent("0");
        expect(card("Total books")).toHaveTextContent("—");
    });
});
