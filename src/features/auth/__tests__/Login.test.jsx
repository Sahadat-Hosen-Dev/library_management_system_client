import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { Login } from "../Login";

vi.mock("../components/AuthLayout", () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock("../components/LoginFormField", () => ({
    default: () => <div data-testid="login-form" />,
}));

const renderLogin = () =>
    render(
        <MemoryRouter>
            <Login />
        </MemoryRouter>
    );

describe("Login", () => {
    it("should render the login form", () => {
        renderLogin();

        expect(screen.getByTestId("login-form")).toBeInTheDocument();
    });

    it("should link to the register page", () => {
        renderLogin();

        expect(screen.getByRole("link", { name: /register/i })).toHaveAttribute("href", "/register");
    });
});
