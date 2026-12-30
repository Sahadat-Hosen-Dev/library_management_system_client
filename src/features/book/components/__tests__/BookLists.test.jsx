import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import BookLists from "../BookLists";

vi.mock("../BookCard", () => ({ default: ({ book }) => <p>card {book.name}</p> }));
vi.mock("../../../../components/shared/NoData", () => ({ default: ({ message }) => <p>{message}</p> }));

describe("BookLists", () => {
    it("should show the empty state without books", () => {
        render(<BookLists books={[]} />);

        expect(screen.getByText("No books found")).toBeInTheDocument();
    });

    it("should render a card for each book", () => {
        render(<BookLists books={[{ _id: "b1", name: "Dune" }, { _id: "b2", name: "Emma" }]} />);

        expect(screen.getByText("card Dune")).toBeInTheDocument();
        expect(screen.getByText("card Emma")).toBeInTheDocument();
        expect(screen.queryByText("No books found")).not.toBeInTheDocument();
    });
});
