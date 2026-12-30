import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useUpdateBook } from "../../hooks/useBookMutations";
import EditBook from "../EditBook";

vi.mock("../../hooks/useBookMutations", () => ({ useUpdateBook: vi.fn() }));
vi.mock("../../../../components/shared/ModalUi", () => ({
    default: ({ open, handleClose, children }) =>
        open ? (
            <div role="dialog">
                {children}
                <button onClick={handleClose}>Close</button>
            </div>
        ) : null,
}));
vi.mock("../../../../components/ui/InputField", () => ({
    default: ({ label, size, fullWidth, multiline, minRows, ...props }) => (
        <>
            <label htmlFor={props.name}>{label}</label>
            <input id={props.name} {...props} />
        </>
    ),
}));
vi.mock("../../../../components/ui/SelectField", () => ({
    default: ({ label, options, value, size, ...props }) => (
        <select aria-label={label} value={value ?? ""} {...props}>
            <option value="" />
            {options.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
            ))}
        </select>
    ),
}));
vi.mock("../../../../components/ui/UploadImageButton", () => ({
    default: ({ onChange, children }) => (
        <label>
            {children}
            <input type="file" onChange={onChange} />
        </label>
    ),
}));
vi.mock("../../../../components/ui/ImageField", () => ({
    default: ({ img }) => <div data-testid="preview" data-src={img ?? ""} />,
}));

const editBook = vi.fn();
const image = new File(["x"], "dune.png", { type: "image/png" });

const openForm = () => fireEvent.click(screen.getByTestId("EditIcon").closest("button"));
const submit = () => fireEvent.click(screen.getByRole("button", { name: "Submit" }));
const type = (label, value) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
const chooseImage = () =>
    fireEvent.change(screen.getByLabelText("Choose Book Image"), { target: { files: [image] } });
const sentValues = () => Object.fromEntries(editBook.mock.calls[0][0].formData);

describe("EditBook", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        useUpdateBook.mockReturnValue({ mutate: editBook, isPending: false });
        // jsdom has no createObjectURL
        vi.stubGlobal("URL", Object.assign(class extends URL {}, {
            createObjectURL: () => "blob:preview",
        }));
    });

    afterEach(() => vi.unstubAllGlobals());

    it("should open and close the form", () => {
        render(<EditBook id="b1" />);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

        openForm();
        expect(screen.getByText("Edit Book")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Close" }));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    const book = {
        name: "Emma",
        authorName: "Austen",
        summary: "Match making",
        inStock: 2,
        status: "available",
        image: "emma.png",
    };

    it("should start with the book's current values", () => {
        render(<EditBook id="b1" book={book} />);
        openForm();

        expect(screen.getByLabelText("Book Name")).toHaveValue("Emma");
        expect(screen.getByLabelText("InStock")).toHaveValue("2");
        expect(screen.getByLabelText("Status")).toHaveValue("available");
        expect(screen.getByTestId("preview")).toHaveAttribute("data-src", "emma.png");
    });

    it("should send only what was changed", async () => {
        render(<EditBook id="b1" book={book} />);
        openForm();
        type("Author Name", "Jane Austen");

        submit();

        await waitFor(() => expect(editBook).toHaveBeenCalledTimes(1));
        expect(sentValues()).toEqual({ authorName: "Jane Austen" });
    });

    it("should preview the chosen image", () => {
        render(<EditBook id="b1" />);
        openForm();

        chooseImage();

        expect(screen.getByTestId("preview")).toHaveAttribute("data-src", "blob:preview");
    });

    it("should send only the filled fields", async () => {
        render(<EditBook id="b1" />);
        openForm();
        type("Book Name", "Dune");

        submit();

        await waitFor(() => expect(editBook).toHaveBeenCalledTimes(1));
        expect(editBook.mock.calls[0][0].id).toBe("b1");
        expect(sentValues()).toEqual({ name: "Dune" });
    });

    it("should send every field, the status and the image", async () => {
        render(<EditBook id="b1" />);
        openForm();
        type("Book Name", "Dune");
        type("Author Name", "Herbert");
        type("Summary", "Sand");
        type("InStock", "0");
        type("Status", "out_of_stock");
        chooseImage();

        submit();

        await waitFor(() => expect(editBook).toHaveBeenCalledTimes(1));
        expect(sentValues()).toMatchObject({
            name: "Dune",
            authorName: "Herbert",
            summary: "Sand",
            inStock: "0",
            status: "out_of_stock",
        });
        expect(sentValues().image.name).toBe("dune.png");
        // still open until the request succeeds
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("should close the form after a successful update", async () => {
        editBook.mockImplementation((variables, { onSuccess }) => onSuccess());
        render(<EditBook id="b1" />);
        openForm();

        submit();

        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    });

    it("should disable submit while updating", () => {
        useUpdateBook.mockReturnValue({ mutate: editBook, isPending: true });
        render(<EditBook id="b1" />);

        openForm();

        expect(screen.getByRole("button", { name: "Submit" })).toBeDisabled();
    });
});
