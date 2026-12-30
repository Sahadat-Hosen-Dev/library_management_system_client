import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import AdminRoutes from "../AdminRoutes";

vi.mock("../../features/user", () => ({ UserManagement: () => <p>users page</p> }));
vi.mock("../../features/book/AdminBookManagement", () => ({ AdminBookManagement: () => <p>books page</p> }));
vi.mock("../../features/bookIssue/BookIssuesManagementAdmin", () => ({
    BookIssuesManagementAdmin: () => <p>issues page</p>,
}));

describe("AdminRoutes", () => {
    it.each([
        ["/admin", "users page"],
        ["/admin/dashboard", "users page"],
        ["/admin/book_management", "books page"],
        ["/admin/book_issues", "issues page"],
    ])("should show the right page at %s", (path, page) => {
        render(
            <MemoryRouter initialEntries={[path]}>
                <Routes>
                    <Route path="/admin">{AdminRoutes()}</Route>
                </Routes>
            </MemoryRouter>
        );

        expect(screen.getByText(page)).toBeInTheDocument();
    });
});
