import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { toast } from "react-toastify";
import BookCard from "../BookCard";

vi.mock("react-toastify", () => ({ toast: { error: vi.fn() } }));

const book = {
    _id: "b1",
    name: "Dune",
    authorName: "Frank Herbert",
    image: "dune.png",
    inStock: 3,
    status: "available",
};

const renderCard = (value) =>
    render(
        <MemoryRouter>
            <BookCard book={{ ...book, ...value }} />
        </MemoryRouter>
    );

describe("BookCard", () => {
    beforeEach(() => vi.clearAllMocks());

    it("should show the book details", () => {
        renderCard();

        expect(screen.getByRole("img", { name: "Dune" })).toHaveAttribute("src", "dune.png");
        expect(screen.getByRole("heading", { name: "Dune" })).toBeInTheDocument();
        expect(screen.getByText("by Frank Herbert")).toBeInTheDocument();
        expect(screen.getByText("3 available")).toBeInTheDocument();
    });

    it("should link to the book details page", () => {
        renderCard();

        expect(screen.getByRole("link", { name: "Details" })).toHaveAttribute("href", "/bookDetails/b1");
    });

    it("should link to the issue form when in stock", () => {
        renderCard();

        expect(screen.getByRole("link", { name: "Book Issue" })).toHaveAttribute("href", "/bookIssueFrom/b1");
    });

    it("should show a toast instead of linking when out of stock", () => {
        renderCard({ inStock: 0 });

        fireEvent.click(screen.getByRole("button", { name: "Book Issue" }));

        expect(screen.queryByRole("link", { name: "Book Issue" })).not.toBeInTheDocument();
        expect(toast.error).toHaveBeenCalledWith("Out of Stock!");
        expect(screen.getByText("Out of stock")).toBeInTheDocument();
    });
});
