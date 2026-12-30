import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useAuthContext } from "../../../auth/hooks/useAuthContext";
import { useDeleteReview, useUpdateReview } from "../../hooks/useReviewMutations";
import ReviewListItem from "../ReviewListItem";

vi.mock("../../../auth/hooks/useAuthContext", () => ({ useAuthContext: vi.fn() }));
vi.mock("../../hooks/useReviewMutations", () => ({ useDeleteReview: vi.fn(), useUpdateReview: vi.fn() }));
vi.mock("../../../../components/ui/TextField", () => ({ default: ({ children }) => <p>{children}</p> }));
vi.mock("../../../../components/ui/ImageField", () => ({
    default: ({ img }) => <img alt="avatar" src={img} />,
}));
vi.mock("../../../../components/ui/IconButtonField", () => ({
    default: ({ children }) => <span>{children}</span>,
}));
vi.mock("../../../../components/shared/ModalUi", () => ({
    default: ({ open, children }) => (open ? <div role="dialog">{children}</div> : null),
}));
vi.mock("../../../../components/ui/InputField", () => ({
    default: ({ label, error, helperText, size, ...props }) => (
        <>
            <input aria-label={label} aria-invalid={error} {...props} />
            {helperText && <span>{helperText}</span>}
        </>
    ),
}));
vi.mock("../../../../components/ui/ButtonField", () => ({
    default: ({ children, disabled }) => <button disabled={disabled}>{children}</button>,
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

const updateReview = vi.fn();
const deleteReview = vi.fn();
const review = (user) => ({
    _id: "r1",
    content: "Great book",
    createdAt: new Date(2026, 2, 15, 14, 5).toISOString(),
    user: { _id: "u1", username: "sam", ...user },
});

const renderItem = (value = review()) =>
    render(<ReviewListItem review={value} index={1} page={2} limit={10} />);
const openEdit = () => fireEvent.click(screen.getByTestId("EditIcon"));

describe("ReviewListItem", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        useAuthContext.mockReturnValue({ user: { _id: "u1" } });
        useUpdateReview.mockReturnValue({ mutate: updateReview, isPending: false });
        useDeleteReview.mockReturnValue({ mutate: deleteReview });
    });

    it("should show the number, author, content and date", () => {
        renderItem();

        expect(screen.getByText("12")).toBeInTheDocument();
        expect(screen.getByText("sam")).toBeInTheDocument();
        expect(screen.getByText("Great book")).toBeInTheDocument();
        expect(screen.getByText("3/15/2026 2:05 PM")).toBeInTheDocument();
    });

    it("should use the full name without a username", () => {
        renderItem(review({ username: "", profile: { firstName: "Sam", lastName: "Lee" } }));

        expect(screen.getByText("Sam Lee")).toBeInTheDocument();
    });

    it("should show the profile picture, or a default avatar without one", () => {
        const { unmount } = renderItem(review({ profile: { avator: "me.png" } }));
        expect(screen.getByRole("img", { name: "avatar" })).toHaveAttribute("src", "me.png");
        unmount();

        renderItem();
        expect(screen.getByTestId("PersonIcon")).toBeInTheDocument();
    });

    it("should hide edit and delete from other users", () => {
        useAuthContext.mockReturnValue({ user: { _id: "u2" } });
        renderItem();

        expect(screen.queryByTestId("EditIcon")).not.toBeInTheDocument();
        expect(screen.queryByTestId("DeleteIcon")).not.toBeInTheDocument();
    });

    it("should delete the owner's review only after confirming", () => {
        renderItem();

        fireEvent.click(screen.getByTestId("DeleteIcon"));
        expect(deleteReview).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole("button", { name: "Delete" }));

        expect(deleteReview).toHaveBeenCalledWith({ id: "r1" });
    });

    it("should update the review from the edit form", async () => {
        renderItem();
        openEdit();

        fireEvent.change(screen.getByRole("textbox", { name: "Review" }), { target: { value: "Even better" } });
        fireEvent.click(screen.getByRole("button", { name: "Edit" }));

        await waitFor(() =>
            expect(updateReview).toHaveBeenCalledWith({ id: "r1", content: "Even better" }, expect.anything())
        );
    });

    it("should start with the current text and close after saving", async () => {
        updateReview.mockImplementation((variables, { onSuccess }) => onSuccess());
        renderItem();
        openEdit();
        expect(screen.getByRole("textbox", { name: "Review" })).toHaveValue("Great book");

        fireEvent.click(screen.getByRole("button", { name: "Edit" }));

        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    });

    it("should show a deleted user without crashing", () => {
        renderItem({ ...review(), user: null });

        expect(screen.getByText("Deleted user")).toBeInTheDocument();
        expect(screen.queryByTestId("DeleteIcon")).not.toBeInTheDocument();
    });

    it("should require text when editing", async () => {
        renderItem();
        openEdit();
        fireEvent.change(screen.getByRole("textbox", { name: "Review" }), { target: { value: "" } });

        fireEvent.click(screen.getByRole("button", { name: "Edit" }));

        expect(await screen.findByText("This is required")).toBeInTheDocument();
        expect(updateReview).not.toHaveBeenCalled();
    });

    it("should disable the edit button while updating", () => {
        useUpdateReview.mockReturnValue({ mutate: updateReview, isPending: true });
        renderItem();

        openEdit();

        expect(screen.getByRole("button", { name: "Edit" })).toBeDisabled();
    });
});
