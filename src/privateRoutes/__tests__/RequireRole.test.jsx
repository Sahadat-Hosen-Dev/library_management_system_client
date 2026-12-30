import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { useAuthContext } from "../../features/auth/hooks/useAuthContext";
import RequireRole from "../RequireRole";

vi.mock("../../features/auth/hooks/useAuthContext", () => ({ useAuthContext: vi.fn() }));
vi.mock("../homeFor", () => ({ homeFor: () => "/own-home" }));

const Probe = () => {
    const { pathname, state } = useLocation();
    return <p>at {pathname} from {state?.from?.pathname ?? "-"}</p>;
};

const renderAt = (auth, element = <RequireRole role="user" />) => {
    useAuthContext.mockReturnValue(auth);
    render(
        <MemoryRouter initialEntries={["/private"]}>
            <Routes>
                <Route element={element}>
                    <Route path="/private" element={<p>private page</p>} />
                </Route>
                <Route path="*" element={<Probe />} />
            </Routes>
        </MemoryRouter>
    );
};

describe("RequireRole", () => {
    it("should send a visitor to login and remember the page", () => {
        renderAt({ access_token: null, user: null });

        expect(screen.getByText("at /login from /private")).toBeInTheDocument();
    });

    it("should send another role to its own home", () => {
        renderAt({ access_token: "token", user: { role: "admin" } });

        expect(screen.getByText("at /own-home from -")).toBeInTheDocument();
    });

    it("should let the right role in", () => {
        renderAt({ access_token: "token", user: { role: "user" } });

        expect(screen.getByText("private page")).toBeInTheDocument();
    });

    it("should render children instead of the outlet when given", () => {
        renderAt(
            { access_token: "token", user: { role: "user" } },
            <RequireRole role="user"><p>child</p></RequireRole>
        );

        expect(screen.getByText("child")).toBeInTheDocument();
    });
});
