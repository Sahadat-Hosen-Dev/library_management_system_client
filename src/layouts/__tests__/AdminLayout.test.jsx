import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { useAuthContext } from "../../features/auth/hooks/useAuthContext";
import AdminLayout from "../AdminLayout";

vi.mock("../../features/auth/hooks/useAuthContext", () => ({ useAuthContext: vi.fn() }));

const logout = vi.fn();

const renderLayout = () =>
    render(
        <MemoryRouter initialEntries={["/admin/book_management"]}>
            <Routes>
                <Route path="/admin" element={<AdminLayout />}>
                    <Route path="book_management" element={<p>books page</p>} />
                    <Route path="book_issues" element={<p>issues page</p>} />
                </Route>
                <Route path="/" element={<p>home page</p>} />
            </Routes>
        </MemoryRouter>
    );

const menu = (name) => screen.getByRole("button", { name });

describe("AdminLayout", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        useAuthContext.mockReturnValue({ logout });
    });

    it("should show the headings and the current page", () => {
        renderLayout();

        expect(screen.getByRole("heading", { name: "Admin Pannel" })).toBeInTheDocument();
        expect(screen.getByText("books page")).toBeInTheDocument();
    });

    it("should link to each admin page", () => {
        renderLayout();

        expect(screen.getByRole("link", { name: "Users" })).toHaveAttribute("href", "/admin/dashboard");
        expect(screen.getByRole("link", { name: "Book Management" })).toHaveAttribute("href", "/admin/book_management");
        expect(screen.getByRole("link", { name: "Book Issues" })).toHaveAttribute("href", "/admin/book_issues");
    });

    it("should highlight the active menu item as the page changes", () => {
        renderLayout();
        expect(menu("Book Management")).toHaveClass("MuiButton-contained");
        expect(menu("Book Issues")).toHaveClass("MuiButton-outlined");

        fireEvent.click(menu("Book Issues"));

        expect(menu("Book Issues")).toHaveClass("MuiButton-contained");
        expect(menu("Book Management")).toHaveClass("MuiButton-outlined");
    });

    it("should log out and go home", async () => {
        renderLayout();

        fireEvent.click(menu("Logout"));

        expect(await screen.findByText("home page")).toBeInTheDocument();
        expect(logout).toHaveBeenCalledTimes(1);
    });
});
