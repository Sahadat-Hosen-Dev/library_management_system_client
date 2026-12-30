import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useDeleteUser } from "../../hooks/useUserMutations";
import { UserTable } from "../UserTable";

vi.mock("../../hooks/useUserMutations", () => ({ useDeleteUser: vi.fn() }));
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

const users = [
    { _id: "u1", username: "sam", email: "s@b.com", role: "user", profile: { phone: "123" } },
    { _id: "u2", username: "ada", email: "a@b.com", role: "admin" },
];

const deleteUser = vi.fn();
const deleteButtons = () => screen.getAllByTestId("ClearIcon").map((icon) => icon.closest("button"));
const confirmDelete = () => fireEvent.click(screen.getByRole("button", { name: "Delete" }));

describe("UserTable", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        useDeleteUser.mockReturnValue({ mutate: deleteUser, isPending: false });
    });

    it("should show a row for each user with N/A for missing values", () => {
        render(<UserTable users={users} />);

        const [, first, second] = screen.getAllByRole("row");
        expect(first).toHaveTextContent("1sams@b.comuser123N/A");
        expect(second).toHaveTextContent("2adaa@b.comadminN/AN/A");
    });

    it("should continue numbering on later pages", () => {
        render(<UserTable users={users} page={2} limit={10} />);

        expect(screen.getAllByRole("row")[1]).toHaveTextContent(/^11sam/);
    });

    it("should show a message without users", () => {
        // the source puts a <p> inside <tbody>, which makes React log a warning
        render(<UserTable users={[]} />);

        expect(screen.getByText("No data!")).toBeInTheDocument();
    });

    it("should delete a normal user only after confirming", () => {
        render(<UserTable users={users} />);

        fireEvent.click(deleteButtons()[0]);
        expect(screen.getByText('Delete user "sam"?')).toBeInTheDocument();
        expect(deleteUser).not.toHaveBeenCalled();

        confirmDelete();
        expect(deleteUser).toHaveBeenCalledWith({ id: "u1" });
    });

    it("should keep the user when the delete is cancelled", () => {
        render(<UserTable users={users} />);

        fireEvent.click(deleteButtons()[0]);
        fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

        expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
        expect(deleteUser).not.toHaveBeenCalled();
    });

    it("should not allow deleting an admin", () => {
        render(<UserTable users={users} />);

        expect(deleteButtons()[1]).toBeDisabled();
    });

    it("should disable delete while deleting", () => {
        useDeleteUser.mockReturnValue({ mutate: deleteUser, isPending: true });
        render(<UserTable users={users} />);

        expect(deleteButtons()[0]).toBeDisabled();
    });
});
