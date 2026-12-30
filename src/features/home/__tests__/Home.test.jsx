import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Home from "../Home";

vi.mock("../components/Header", () => ({ default: () => <p>header</p> }));
vi.mock("../components/Gallery", () => ({ default: () => <p>gallery</p> }));
vi.mock("../components/LibraryHighlightsList", () => ({ default: () => <p>highlights</p> }));
vi.mock("../components/HowItWorks", () => ({ default: () => <p>steps</p> }));
vi.mock("../components/Reveal", () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock("../components/Footer", () => ({ default: () => <p>footer</p> }));
vi.mock("../../book/BookManagement", () => ({ BookManagement: () => <p>books</p> }));

describe("Home", () => {
    it("should render the sections in order", () => {
        render(<Home />);

        const order = ["header", "books", "gallery", "highlights", "steps", "footer"];
        const sections = screen.getAllByText(new RegExp(`^(${order.join("|")})$`));
        expect(sections.map((section) => section.textContent)).toEqual(order);
        expect(screen.getByText("books").parentElement).toHaveAttribute("id", "books");
    });
});
