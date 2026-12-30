import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import BookSection from "../BookSection";

vi.mock("../Summary", () => ({ default: ({ book }) => <p>summary of {book.name}</p> }));
vi.mock("react-toastify", () => ({ toast: { error: vi.fn() } }));

const book = {
    _id: "b1",
    name: "Dune",
    authorName: "Frank Herbert",
    image: "dune.png",
    inStock: 3,
    status: "available",
};

const renderSection = (value) =>
    render(
        <MemoryRouter>
            <BookSection book={value} />
        </MemoryRouter>
    );

const line = (label) => screen.getByText(label).parentElement;

describe("BookSection", () => {
    it("should show the book details", () => {
        renderSection(book);

        expect(screen.getByRole("img", { name: "Dune" })).toHaveAttribute("src", "dune.png");
        expect(line("Book Name:")).toHaveTextContent("Dune");
        expect(line("Author:")).toHaveTextContent("Frank Herbert");
        expect(line("Status:")).toHaveTextContent("available");
        expect(line("In Stock:")).toHaveTextContent("3");
    });

    it("should pass the book to the summary", () => {
        renderSection(book);

        expect(screen.getByText("summary of Dune")).toBeInTheDocument();
    });

    it("should show fallbacks for missing details", () => {
        renderSection({});

        expect(line("Book Name:")).toHaveTextContent("Unknown Title");
        expect(line("Author:")).toHaveTextContent("Unknown Author");
        expect(line("Status:")).toHaveTextContent("N/A");
        expect(line("In Stock:")).toHaveTextContent("0");
    });

    it("should link to the issue form when in stock", () => {
        renderSection(book);

        expect(screen.getByRole("link", { name: "Book Issue" })).toHaveAttribute("href", "/bookIssueFrom/b1");
    });

    it("should disable book issue when out of stock", () => {
        renderSection({ ...book, inStock: 0 });

        expect(screen.getByRole("button", { name: "Book Issue" })).toBeDisabled();
        expect(screen.queryByRole("link", { name: "Book Issue" })).not.toBeInTheDocument();
    });
});
