import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { useAuthContext } from "../../../auth/hooks/useAuthContext";
import { useCreateReview } from "../../hooks/useReviewMutations";
import ReviewCreateFrom from "../ReviewCreateFrom";

vi.mock("../../../auth/hooks/useAuthContext", () => ({ useAuthContext: vi.fn() }));
vi.mock("../../hooks/useReviewMutations", () => ({ useCreateReview: vi.fn() }));
vi.mock("../../../../components/ui/InputField", () => ({
    default: ({ label, error, helperText, fullWidth, multiline, minRows, ...props }) => (
        <>
            <input aria-label={label} aria-invalid={error} {...props} />
            {helperText && <span>{helperText}</span>}
        </>
    ),
}));

const createReview = vi.fn();
const LoginPage = () => <p>Login, from {useLocation().state.from.pathname}</p>;

const renderForm = () =>
    render(
        <MemoryRouter initialEntries={["/bookDetails/b1"]}>
            <Routes>
                <Route path="/bookDetails/b1" element={<ReviewCreateFrom id="b1" />} />
                <Route path="/login" element={<LoginPage />} />
            </Routes>
        </MemoryRouter>
    );

const type = (value) =>
    fireEvent.change(screen.getByRole("textbox", { name: "Review" }), { target: { value } });
const submit = () => fireEvent.click(screen.getByRole("button", { name: "Add Review" }));

describe("ReviewCreateFrom", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        useAuthContext.mockReturnValue({ access_token: "token" });
        useCreateReview.mockReturnValue({ mutate: createReview, isPending: false });
    });

    it("should require a review", async () => {
        renderForm();

        submit();

        expect(await screen.findByText("This is required")).toBeInTheDocument();
        expect(createReview).not.toHaveBeenCalled();
    });

    it("should create the review for the book", async () => {
        renderForm();
        type("Great book");

        submit();

        await waitFor(() =>
            expect(createReview).toHaveBeenCalledWith({ id: "b1", content: "Great book" }, expect.anything())
        );
    });

    it("should clear the text after the review is added", async () => {
        createReview.mockImplementation((variables, { onSuccess }) => onSuccess());
        renderForm();
        type("Great book");

        submit();

        await waitFor(() => expect(screen.getByRole("textbox", { name: "Review" })).toHaveValue(""));
    });

    it("should send a logged-out visitor to login", async () => {
        useAuthContext.mockReturnValue({ access_token: null });
        renderForm();
        type("Great book");

        submit();

        expect(await screen.findByText("Login, from /bookDetails/b1")).toBeInTheDocument();
        expect(createReview).not.toHaveBeenCalled();
    });

    it("should warn only visitors that they need to log in", () => {
        const { unmount } = renderForm();
        expect(screen.queryByText("You will be asked to log in.")).not.toBeInTheDocument();
        unmount();

        useAuthContext.mockReturnValue({ access_token: null });
        renderForm();
        expect(screen.getByText("You will be asked to log in.")).toBeInTheDocument();
    });

    it("should disable the button while creating", () => {
        useCreateReview.mockReturnValue({ mutate: createReview, isPending: true });
        renderForm();

        expect(screen.getByRole("button", { name: "Add Review" })).toBeDisabled();
    });
});
