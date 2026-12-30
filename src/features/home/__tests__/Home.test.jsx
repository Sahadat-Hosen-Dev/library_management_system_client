import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Home from "../Home";

vi.mock("../components/Header", () => ({ default: () => <p>header</p> }));
vi.mock("../components/LibraryHighlightsList", () => ({ default: () => <p>highlights</p> }));
vi.mock("../components/HowItWorks", () => ({ default: () => <p>steps</p> }));
vi.mock("../components/Footer", () => ({ default: () => <p>footer</p> }));
vi.mock("../../book/BookManagement", () => ({ BookManagement: () => <p>books</p> }));

describe("Home", () => {
    it("should render the sections in order", () => {
        render(<Home />);

        const sections = screen.getAllByText(/^(header|highlights|steps|books|footer)$/);
        expect(sections.map((section) => section.textContent)).toEqual(["header", "highlights", "steps", "books", "footer"]);
        expect(screen.getByText("books").parentElement).toHaveAttribute("id", "books");
    });
});
