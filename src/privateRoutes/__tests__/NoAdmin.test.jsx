import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { useAuthContext } from "../../features/auth/hooks/useAuthContext";
import NoAdmin from "../NoAdmin";

vi.mock("../../features/auth/hooks/useAuthContext", () => ({ useAuthContext: vi.fn() }));
vi.mock("../homeFor", () => ({ homeFor: () => "/own-home" }));

const renderPublic = (auth, element = <NoAdmin />) => {
    useAuthContext.mockReturnValue(auth);
    render(
        <MemoryRouter>
            <Routes>
                <Route element={element}>
                    <Route path="/" element={<p>public page</p>} />
                </Route>
                <Route path="/own-home" element={<p>admin home</p>} />
            </Routes>
        </MemoryRouter>
    );
};

describe("NoAdmin", () => {
    it("should redirect an admin", () => {
        renderPublic({ access_token: "token", user: { role: "admin" } });

        expect(screen.getByText("admin home")).toBeInTheDocument();
    });

    it.each([
        ["a visitor", { access_token: null, user: null }],
        ["a user", { access_token: "token", user: { role: "user" } }],
    ])("should show the page to %s", (_, auth) => {
        renderPublic(auth);

        expect(screen.getByText("public page")).toBeInTheDocument();
    });

    it("should render children instead of the outlet when given", () => {
        renderPublic({ access_token: null }, <NoAdmin><p>child</p></NoAdmin>);

        expect(screen.getByText("child")).toBeInTheDocument();
    });
});
