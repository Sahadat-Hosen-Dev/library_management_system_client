import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import BookSection from "../BookSection";

vi.mock("../Summary", () => ({ default: ({ book }) => <p>summary of {book.name}</p> }));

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

describe("BookSection", () => {
    it("should show the book details", () => {
        renderSection(book);

        expect(screen.getByRole("img", { name: "Dune" })).toHaveAttribute("src", "dune.png");
        expect(screen.getByRole("heading", { level: 1, name: "Dune" })).toBeInTheDocument();
        expect(screen.getByText("by Frank Herbert")).toBeInTheDocument();
        expect(screen.getByText("3 available")).toBeInTheDocument();
        expect(screen.getByText("Status: available")).toBeInTheDocument();
    });

    it("should pass the book to the summary", () => {
        renderSection(book);

        expect(screen.getByText("summary of Dune")).toBeInTheDocument();
    });

    it("should show fallbacks for missing details", () => {
        renderSection({});

        expect(screen.getByRole("heading", { level: 1, name: "Unknown Title" })).toBeInTheDocument();
        expect(screen.getByText("by Unknown Author")).toBeInTheDocument();
        expect(screen.getByText("Out of stock")).toBeInTheDocument();
        expect(screen.queryByText(/Status:/)).not.toBeInTheDocument();
    });

    it("should link to the issue form when in stock", () => {
        renderSection(book);

        expect(screen.getByRole("link", { name: "Book Issue" })).toHaveAttribute("href", "/bookIssueFrom/b1");
    });

    it("should disable book issue when out of stock", () => {
        renderSection({ ...book, inStock: 0 });

        expect(screen.getByRole("button", { name: "Book Issue" })).toBeDisabled();
        expect(screen.queryByRole("link", { name: "Book Issue" })).not.toBeInTheDocument();
        expect(screen.getByText("All copies are borrowed right now.")).toBeInTheDocument();
    });
});
