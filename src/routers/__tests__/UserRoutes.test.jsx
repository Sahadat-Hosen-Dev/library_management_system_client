import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter, Routes } from "react-router";
import UserRoutes from "../UserRoutes";

vi.mock("../../features/home/Home", () => ({ default: () => <p>home page</p> }));
vi.mock("../../features/book/BookDetails", () => ({ BookDetails: () => <p>details page</p> }));
vi.mock("../../features/bookIssue", () => ({
    BookIssueFrom: () => <p>issue form page</p>,
    BookIssueSuccess: () => <p>success page</p>,
}));
vi.mock("../../features/bookIssue/BookIssues", () => ({ BookIssues: () => <p>issues page</p> }));
vi.mock("../../features/profile/ProfileManagement", () => ({ ProfileManagement: () => <p>profile page</p> }));
vi.mock("../../privateRoutes/NoAdmin", async () => {
    const { Outlet } = await import("react-router");
    return { default: () => <div data-testid="no-admin"><Outlet /></div> };
});
vi.mock("../../privateRoutes/RequireRole", async () => {
    const { Outlet } = await import("react-router");
    return { default: ({ role }) => <div data-testid={`require-${role}`}><Outlet /></div> };
});

describe("UserRoutes", () => {
    it.each([
        ["/", "no-admin", "home page"],
        ["/bookDetails/b1", "no-admin", "details page"],
        ["/bookIssueFrom/b1", "require-user", "issue form page"],
        ["/bookIssueSuccess/i1", "require-user", "success page"],
        ["/bookIssues", "require-user", "issues page"],
        ["/profile", "require-user", "profile page"],
    ])("should show %s behind the %s guard", (path, guard, page) => {
        render(
            <MemoryRouter initialEntries={[path]}>
                <Routes>{UserRoutes()}</Routes>
            </MemoryRouter>
        );

        expect(within(screen.getByTestId(guard)).getByText(page)).toBeInTheDocument();
    });
});
