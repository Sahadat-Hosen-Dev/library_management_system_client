import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../App";

vi.mock("../../layouts/MainLayout", async () => {
    const { Outlet } = await import("react-router");
    return { default: () => <div data-testid="main-layout"><Outlet /></div> };
});
vi.mock("../../layouts/AdminLayout", async () => {
    const { Outlet } = await import("react-router");
    return { default: () => <div data-testid="admin-layout"><Outlet /></div> };
});
vi.mock("../../routers/AuthRoutes", async () => {
    const { Route } = await import("react-router");
    return { default: () => <Route path="/login" element={<p>auth route</p>} /> };
});
vi.mock("../../routers/UserRoutes", async () => {
    const { Route } = await import("react-router");
    return { default: () => <Route path="/" element={<p>user route</p>} /> };
});
vi.mock("../../routers/AdminRoutes", async () => {
    const { Route } = await import("react-router");
    return { default: () => <Route path="dashboard" element={<p>admin route</p>} /> };
});
vi.mock("../../privateRoutes/RequireRole", () => ({
    default: ({ role, children }) => <div data-testid={`require-${role}`}>{children}</div>,
}));
vi.mock("../../privateRoutes/NoAdmin", () => ({
    default: ({ children }) => <div data-testid="no-admin">{children}</div>,
}));

const renderAt = (path) =>
    render(
        <MemoryRouter initialEntries={[path]}>
            <App />
        </MemoryRouter>
    );

const inside = (id, text) => within(screen.getByTestId(id)).getByText(text);

describe("App", () => {
    it.each([
        ["/login", "auth route"],
        ["/", "user route"],
    ])("should show %s in the main layout", (path, page) => {
        renderAt(path);

        expect(inside("main-layout", page)).toBeInTheDocument();
    });

    it("should guard the admin layout with the admin role", () => {
        renderAt("/admin/dashboard");

        expect(inside("require-admin", "admin route")).toBeInTheDocument();
        expect(inside("admin-layout", "admin route")).toBeInTheDocument();
    });

    it("should show the 404 page for an unknown path", () => {
        renderAt("/nowhere");

        expect(inside("no-admin", "404 - Not Found")).toBeInTheDocument();
    });
});
