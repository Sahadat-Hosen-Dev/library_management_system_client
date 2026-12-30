import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter, Routes } from "react-router";
import AuthRoutes from "../AuthRoutes";

vi.mock("../../features/auth/Login", () => ({ Login: () => <p>login page</p> }));
vi.mock("../../features/auth/Register", () => ({ Register: () => <p>register page</p> }));
vi.mock("../../privateRoutes/GuestOnly", async () => {
    const { Outlet } = await import("react-router");
    return { default: () => <div data-testid="guest-only"><Outlet /></div> };
});

describe("AuthRoutes", () => {
    it.each([
        ["/login", "login page"],
        ["/register", "register page"],
    ])("should show %s to guests only", (path, page) => {
        render(
            <MemoryRouter initialEntries={[path]}>
                <Routes>{AuthRoutes()}</Routes>
            </MemoryRouter>
        );

        expect(within(screen.getByTestId("guest-only")).getByText(page)).toBeInTheDocument();
    });
});
