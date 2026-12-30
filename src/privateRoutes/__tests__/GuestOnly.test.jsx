import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { useAuthContext } from "../../features/auth/hooks/useAuthContext";
import GuestOnly from "../GuestOnly";

vi.mock("../../features/auth/hooks/useAuthContext", () => ({ useAuthContext: vi.fn() }));
vi.mock("../homeFor", () => ({ homeFor: () => "/own-home" }));

const Probe = () => <p>at {useLocation().pathname}</p>;

const renderLogin = (auth, from) => {
    useAuthContext.mockReturnValue(auth);
    const entry = { pathname: "/login", state: from && { from: { pathname: from } } };
    render(
        <MemoryRouter initialEntries={[entry]}>
            <Routes>
                <Route element={<GuestOnly />}>
                    <Route path="/login" element={<p>login page</p>} />
                </Route>
                <Route path="*" element={<Probe />} />
            </Routes>
        </MemoryRouter>
    );
};

const loggedIn = (role) => ({ access_token: "token", user: { role } });

describe("GuestOnly", () => {
    it("should show the page to a visitor", () => {
        renderLogin({ access_token: null, user: null });

        expect(screen.getByText("login page")).toBeInTheDocument();
    });

    it("should send a logged-in user home", () => {
        renderLogin(loggedIn("user"));

        expect(screen.getByText("at /own-home")).toBeInTheDocument();
    });

    it.each([
        ["user", "/profile"],
        ["admin", "/admin/book_issues"],
    ])("should return a %s to %s", (role, from) => {
        renderLogin(loggedIn(role), from);

        expect(screen.getByText(`at ${from}`)).toBeInTheDocument();
    });

    it.each([
        ["user", "/admin/dashboard"],
        ["admin", "/profile"],
    ])("should not return a %s to %s", (role, from) => {
        renderLogin(loggedIn(role), from);

        expect(screen.getByText("at /own-home")).toBeInTheDocument();
    });
});
