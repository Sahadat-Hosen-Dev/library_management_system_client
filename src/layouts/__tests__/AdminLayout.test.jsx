import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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

const link = (name) => screen.getByRole("link", { name });

describe("AdminLayout", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        useAuthContext.mockReturnValue({ logout, user: { username: "ada" } });
    });

    it("should show the section, the admin and the current page", () => {
        renderLayout();

        expect(screen.getByText("Admin Panel")).toBeInTheDocument();
        expect(screen.getByText("ada")).toBeInTheDocument();
        expect(screen.getByText("books page")).toBeInTheDocument();
    });

    it("should fall back to Admin without a name", () => {
        useAuthContext.mockReturnValue({ logout, user: {} });
        renderLayout();

        expect(screen.getByText("Admin")).toBeInTheDocument();
    });

    it("should link to each admin page", () => {
        renderLayout();

        expect(link("Users")).toHaveAttribute("href", "/admin/dashboard");
        expect(link("Book Management")).toHaveAttribute("href", "/admin/book_management");
        expect(link("Book Issues")).toHaveAttribute("href", "/admin/book_issues");
    });

    it("should mark the current section as the page changes", () => {
        renderLayout();
        expect(link("Book Management")).toHaveAttribute("aria-current", "page");
        expect(link("Book Issues")).not.toHaveAttribute("aria-current");

        fireEvent.click(link("Book Issues"));

        expect(screen.getByText("issues page")).toBeInTheDocument();
        expect(link("Book Issues")).toHaveAttribute("aria-current", "page");
    });

    it("should open the menu on phones and close it after choosing", async () => {
        renderLayout();

        // the test window is desktop wide, where the phone menu is hidden by CSS
        fireEvent.click(screen.getByLabelText("Open menu"));
        const drawer = screen.getByRole("presentation", { hidden: true });
        fireEvent.click(within(drawer).getByRole("link", { name: "Book Issues", hidden: true }));

        await waitFor(() => expect(screen.queryByRole("presentation", { hidden: true })).not.toBeInTheDocument());
        expect(screen.getByText("issues page")).toBeInTheDocument();
    });

    it("should log out and go home", async () => {
        renderLayout();

        fireEvent.click(screen.getByRole("button", { name: "Logout" }));

        expect(await screen.findByText("home page")).toBeInTheDocument();
        expect(logout).toHaveBeenCalledTimes(1);
    });
});
