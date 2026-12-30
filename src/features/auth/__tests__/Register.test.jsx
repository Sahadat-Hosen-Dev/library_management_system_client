import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { Register } from "../Register";

vi.mock("../components/AuthLayout", () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock("../components/RegisterFormField", () => ({
    default: () => <div data-testid="register-form" />,
}));

const renderRegister = () =>
    render(
        <MemoryRouter>
            <Register />
        </MemoryRouter>
    );

describe("Register", () => {
    it("should render the register form", () => {
        renderRegister();

        expect(screen.getByTestId("register-form")).toBeInTheDocument();
    });

    it("should link to the login page", () => {
        renderRegister();

        expect(screen.getByRole("link", { name: /login/i })).toHaveAttribute("href", "/login");
    });
});
