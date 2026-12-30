import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useDeleteBook } from "../../hooks/useBookMutations";
import { BooksTable } from "../BooksTable";

vi.mock("../../hooks/useBookMutations", () => ({ useDeleteBook: vi.fn() }));
vi.mock("../EditBook", () => ({ default: ({ id }) => <span>edit {id}</span> }));
vi.mock("../../../../components/ui/ImageField", () => ({
    default: ({ img, title }) => <img alt={title} src={img} />,
}));
vi.mock("../../../../components/shared/ConfirmDialog", () => ({
    default: ({ open, message, onConfirm, handleClose }) =>
        open ? (
            <div role="alertdialog">
                <p>{message}</p>
                <button onClick={() => { handleClose(); onConfirm(); }}>Delete</button>
                <button onClick={handleClose}>Cancel</button>
            </div>
        ) : null,
}));

const books = [
    { _id: "b1", name: "Dune", authorName: "Herbert", status: "available", inStock: 3, image: "dune.png" },
    { _id: "b2", name: "Emma", authorName: "Austen", status: "out_of_stock", inStock: 0, image: "emma.png" },
];

const deleteBook = vi.fn();
const deleteButtons = () => screen.getAllByTestId("DeleteIcon").map((icon) => icon.closest("button"));
const confirmDelete = () => fireEvent.click(screen.getByRole("button", { name: "Delete" }));

describe("BooksTable", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        useDeleteBook.mockReturnValue({ mutate: deleteBook, isPending: false });
    });

    it("should show a row for each book", () => {
        render(<BooksTable books={books} />);

        const [, first, second] = screen.getAllByRole("row");
        expect(first).toHaveTextContent("1DuneHerbert3Available");
        expect(second).toHaveTextContent("2EmmaAusten0Out of stock");
        expect(screen.getByRole("img", { name: "Dune" })).toHaveAttribute("src", "dune.png");
        expect(screen.getByText("edit b1")).toBeInTheDocument();
    });

    it("should continue numbering on later pages", () => {
        render(<BooksTable books={books} page={3} limit={10} />);

        const [, first, second] = screen.getAllByRole("row");
        expect(first).toHaveTextContent(/^21Dune/);
        expect(second).toHaveTextContent(/^22Emma/);
    });

    it("should show a message without books", () => {
        render(<BooksTable books={[]} />);

        expect(screen.getByText("No books found")).toBeInTheDocument();
    });

    it("should delete the chosen book only after confirming", () => {
        render(<BooksTable books={books} />);

        fireEvent.click(deleteButtons()[1]);
        expect(screen.getByText('Delete book "Emma"?')).toBeInTheDocument();
        expect(deleteBook).not.toHaveBeenCalled();

        confirmDelete();
        expect(deleteBook).toHaveBeenCalledWith({ id: "b2" }, expect.anything());
    });

    it("should call onDeleted only after a successful delete", () => {
        const onDeleted = vi.fn();
        render(<BooksTable books={books} onDeleted={onDeleted} />);

        fireEvent.click(deleteButtons()[0]);
        confirmDelete();
        expect(onDeleted).not.toHaveBeenCalled();

        const [, options] = deleteBook.mock.calls[0];
        options.onSuccess();
        expect(onDeleted).toHaveBeenCalledTimes(1);
    });

    it("should disable delete while a delete is running", () => {
        useDeleteBook.mockReturnValue({ mutate: deleteBook, isPending: true });
        render(<BooksTable books={books} />);

        deleteButtons().forEach((button) => expect(button).toBeDisabled());
    });
});
