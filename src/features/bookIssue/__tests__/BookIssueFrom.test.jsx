import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation, useParams } from "react-router";
import { useBook } from "../../book/hooks/useBookQueries";
import { useAuthContext } from "../../auth/hooks/useAuthContext";
import { useCreateBookIssue } from "../hooks/useBookIssueMutations";
import { BookIssueFrom } from "../BookIssueFrom";

vi.mock("../../book/hooks/useBookQueries", () => ({ useBook: vi.fn() }));
vi.mock("../../auth/hooks/useAuthContext", () => ({ useAuthContext: vi.fn() }));
vi.mock("../hooks/useBookIssueMutations", () => ({ useCreateBookIssue: vi.fn() }));
vi.mock("../../../components/shared/LoadingUi", () => ({ default: () => <p>Loading</p> }));
vi.mock("../../../components/shared/ShowError", () => ({ default: () => <p role="alert">Error</p> }));

const createBookIssue = vi.fn();
const book = { name: "Dune", authorName: "Herbert", image: "dune.png" };

const LoginPage = () => <p>Login, from {useLocation().state.from.pathname}</p>;
const SuccessPage = () => <p>Success {useParams().id}</p>;

const renderForm = () =>
    render(
        <MemoryRouter initialEntries={["/bookIssueFrom/b1"]}>
            <Routes>
                <Route path="/bookIssueFrom/:id" element={<BookIssueFrom />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/bookIssueSuccess/:id" element={<SuccessPage />} />
            </Routes>
        </MemoryRouter>
    );

const confirm = () => fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

describe("BookIssueFrom", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        useBook.mockReturnValue({ data: { data: book } });
        useAuthContext.mockReturnValue({ access_token: "token", user: { username: "sam" } });
        useCreateBookIssue.mockReturnValue({ mutate: createBookIssue, isPending: false });
    });

    it("should show the book from the route and the applicant", () => {
        renderForm();

        expect(useBook).toHaveBeenCalledWith("b1");
        expect(screen.getByRole("img", { name: "Dune" })).toHaveAttribute("src", "dune.png");
        expect(screen.getByText("Book Name:").parentElement).toHaveTextContent("Dune");
        expect(screen.getByText("Author Name:").parentElement).toHaveTextContent("Herbert");
        expect(screen.getByText("Applicant:").parentElement).toHaveTextContent("sam");
    });

    it("should show N/A without a user", () => {
        useAuthContext.mockReturnValue({ access_token: null, user: null });
        renderForm();

        expect(screen.getByText("Applicant:").parentElement).toHaveTextContent("N/A");
    });

    it("should send a logged-out visitor to login", () => {
        useAuthContext.mockReturnValue({ access_token: null, user: null });
        renderForm();

        confirm();

        expect(screen.getByText("Login, from /bookIssueFrom/b1")).toBeInTheDocument();
        expect(createBookIssue).not.toHaveBeenCalled();
    });

    it("should issue the book", () => {
        renderForm();

        confirm();

        expect(createBookIssue).toHaveBeenCalledWith({ bookId: "b1" }, expect.anything());
    });

    it("should open the success page after issuing", () => {
        createBookIssue.mockImplementation((variables, { onSuccess }) => onSuccess({ data: { _id: "i1" } }));
        renderForm();

        confirm();

        expect(screen.getByText("Success i1")).toBeInTheDocument();
    });

    it("should show loading", () => {
        useBook.mockReturnValue({ isPending: true });
        renderForm();

        expect(screen.getByText("Loading")).toBeInTheDocument();
    });

    it("should show an error when the book cannot be loaded", () => {
        useBook.mockReturnValue({ isPending: false, isError: true });
        renderForm();

        expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    it("should not allow requesting a book that is out of stock", () => {
        useBook.mockReturnValue({ data: { data: { ...book, inStock: 0 } } });
        renderForm();

        expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
        expect(screen.getByText("All copies are borrowed right now.")).toBeInTheDocument();
    });

    it("should link back to the book on Cancel", () => {
        renderForm();

        expect(screen.getByRole("link", { name: "Cancel" })).toHaveAttribute("href", "/bookDetails/b1");
    });

    it("should disable confirm while issuing", () => {
        useCreateBookIssue.mockReturnValue({ mutate: createBookIssue, isPending: true });
        renderForm();

        expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
    });
});
