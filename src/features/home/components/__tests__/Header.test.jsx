import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { useAuthContext } from "../../../auth/hooks/useAuthContext";
import Header from "../Header";

vi.mock("../../../auth/hooks/useAuthContext", () => ({ useAuthContext: vi.fn() }));
vi.mock("../HeroSlider", () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock("../scrollBehavior", () => ({ scrollBehavior: () => "smooth" }));

const renderHeader = () =>
    render(
        <MemoryRouter>
            <Header />
            <div id="books" />
        </MemoryRouter>
    );

describe("Header", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        useAuthContext.mockReturnValue({ access_token: null });
    });

    it("should invite a visitor to register", () => {
        renderHeader();

        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Welcome to our Public Library");
        expect(screen.getByRole("link", { name: "Join for free" })).toHaveAttribute("href", "/register");
    });

    it("should link a logged-in user to their borrowed books", () => {
        useAuthContext.mockReturnValue({ access_token: "token" });
        renderHeader();

        expect(screen.getByRole("link", { name: "My borrowed books" })).toHaveAttribute("href", "/bookIssues");
        expect(screen.queryByRole("link", { name: "Join for free" })).not.toBeInTheDocument();
    });

    it("should scroll to the books", () => {
        const { container } = renderHeader();
        const scrollIntoView = vi.fn();
        container.querySelector("#books").scrollIntoView = scrollIntoView;

        fireEvent.click(screen.getByRole("button", { name: "Browse books" }));

        expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth" });
    });
});
