import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useCreateBook } from "../../hooks/useBookMutations";
import CreateBook from "../CreateBook";

vi.mock("../../hooks/useBookMutations", () => ({ useCreateBook: vi.fn() }));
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
    default: ({ label, error, helperText, size, fullWidth, multiline, minRows, ...props }) => (
        <>
            <label htmlFor={props.name}>{label}</label>
            <input id={props.name} aria-invalid={error} {...props} />
            {helperText && <span>{helperText}</span>}
        </>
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
    default: ({ img }) => <img alt="preview" src={img} />,
}));

const createBook = vi.fn();
const image = new File(["x"], "dune.png", { type: "image/png" });

const openForm = () => fireEvent.click(screen.getByRole("button", { name: "Create" }));
const submit = () => fireEvent.click(screen.getByRole("button", { name: "Submit" }));
const type = (label, value) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
const chooseImage = (files = [image]) =>
    fireEvent.change(screen.getByLabelText("Upload Book Image"), { target: { files } });

const fillForm = () => {
    type("Book Name", "Dune");
    type("Author Name", "Herbert");
    type("Summary", "Sand");
    type("InStock", "3");
    chooseImage();
};

describe("CreateBook", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        useCreateBook.mockReturnValue({ mutate: createBook, isPending: false });
        // jsdom has no createObjectURL
        vi.stubGlobal("URL", Object.assign(class extends URL {}, {
            createObjectURL: () => "blob:preview",
        }));
    });

    afterEach(() => vi.unstubAllGlobals());

    it("should open and close the form", () => {
        render(<CreateBook />);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

        openForm();
        expect(screen.getByRole("heading", { name: "Add new Book" })).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Close" }));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("should require every field and not create", async () => {
        render(<CreateBook />);
        openForm();

        submit();

        expect(await screen.findByText("Book name is required!")).toBeInTheDocument();
        expect(screen.getByText("Author name is required!")).toBeInTheDocument();
        expect(screen.getByText("Summary is required!")).toBeInTheDocument();
        expect(screen.getByText("InStock is required!")).toBeInTheDocument();
        expect(createBook).not.toHaveBeenCalled();
    });

    it("should require an image", async () => {
        render(<CreateBook />);
        openForm();
        type("Book Name", "Dune");
        type("Author Name", "Herbert");
        type("Summary", "Sand");
        type("InStock", "3");

        await act(async () => submit());
        expect(screen.getByText("Book Image is required!")).toBeInTheDocument();
        expect(createBook).not.toHaveBeenCalled();

        // the image was the only thing missing
        chooseImage();
        await act(async () => submit());
        expect(createBook).toHaveBeenCalledTimes(1);
    });

    it.each(["abc", "-1", "1.5"])("should not accept %s as stock", async (value) => {
        render(<CreateBook />);
        openForm();
        fillForm();
        type("InStock", value);

        submit();

        expect(await screen.findByText("Enter a whole number, 0 or more")).toBeInTheDocument();
        expect(createBook).not.toHaveBeenCalled();
    });

    it("should preview the chosen image", () => {
        render(<CreateBook />);
        openForm();
        expect(screen.queryByRole("img", { name: "preview" })).not.toBeInTheDocument();

        chooseImage();

        expect(screen.getByRole("img", { name: "preview" })).toHaveAttribute("src", "blob:preview");
    });

    it("should not preview when no file is chosen", () => {
        render(<CreateBook />);
        openForm();

        chooseImage([]);

        expect(screen.queryByRole("img", { name: "preview" })).not.toBeInTheDocument();
    });

    it("should send the typed values as form data", async () => {
        render(<CreateBook />);
        openForm();
        fillForm();

        submit();

        await waitFor(() => expect(createBook).toHaveBeenCalledTimes(1));
        const [{ formData }] = createBook.mock.calls[0];
        expect(Object.fromEntries(formData)).toMatchObject({
            name: "Dune",
            authorName: "Herbert",
            summary: "Sand",
            inStock: "3",
            status: "available",
        });
        expect(formData.get("image").name).toBe("dune.png");
        // still open until the request succeeds
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("should close the form after a successful create", async () => {
        createBook.mockImplementation((variables, { onSuccess }) => onSuccess());
        render(<CreateBook />);
        openForm();
        fillForm();

        submit();

        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    });

    it("should disable submit while creating", () => {
        useCreateBook.mockReturnValue({ mutate: createBook, isPending: true });
        render(<CreateBook />);

        openForm();

        expect(screen.getByRole("button", { name: "Submit" })).toBeDisabled();
    });
});
