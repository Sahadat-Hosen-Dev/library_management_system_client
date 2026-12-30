import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useAuthContext } from "../../../auth/hooks/useAuthContext";
import { useUpdateBookIssueStatus } from "../../hooks/useBookIssueMutations";
import BookIssuesTable from "../BookIssuesTable";

vi.mock("../../../auth/hooks/useAuthContext", () => ({ useAuthContext: vi.fn() }));
vi.mock("../../hooks/useBookIssueMutations", () => ({ useUpdateBookIssueStatus: vi.fn() }));
vi.mock("../../../../components/shared/ModalUi", () => ({
    default: ({ open, children }) => (open ? <div role="dialog">{children}</div> : null),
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

const updateStatus = vi.fn();
const onDelete = vi.fn();
const issue = (value) => ({
    _id: "i1",
    status: "pending",
    createdAt: new Date(2026, 2, 15, 12).toISOString(),
    book: { name: "Dune" },
    user: { username: "sam" },
    ...value,
});

const renderTable = (props) =>
    render(<BookIssuesTable bookIssues={[issue()]} handleDeleteBookIssue={onDelete} {...props} />);
const deleteButton = () => screen.getByTestId("DeleteIcon").closest("button");
const confirmDelete = () => fireEvent.click(screen.getByRole("button", { name: "Delete" }));

describe("BookIssuesTable", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        useAuthContext.mockReturnValue({ user: { role: "user" } });
        useUpdateBookIssueStatus.mockReturnValue({ mutate: updateStatus, isPending: false });
    });

    it("should show a row for each issue with numbering for the page", () => {
        renderTable({ page: 2, limit: 10, bookIssues: [issue(), issue({ _id: "i2" })] });

        const [, first, second] = screen.getAllByRole("row");
        expect(first).toHaveTextContent(/^11DunePending03\/15\/2026/);
        expect(second).toHaveTextContent(/^12Dune/);
    });

    it("should label public_hand as Own hand", () => {
        renderTable({ bookIssues: [issue({ status: "public_hand" })] });

        expect(screen.getByRole("cell", { name: "Own hand" })).toBeInTheDocument();
    });

    it("should show a message without issues", () => {
        renderTable({ bookIssues: [] });

        expect(screen.getByText("No book issues found")).toBeInTheDocument();
    });

    it("should show the borrower only to admins, and the author to users", () => {
        const rows = [issue({ book: { name: "Dune", authorName: "Herbert" } })];
        const { unmount } = renderTable({ bookIssues: rows });
        expect(screen.queryByRole("columnheader", { name: "Borrower" })).not.toBeInTheDocument();
        expect(screen.getByText("Herbert")).toBeInTheDocument();
        unmount();

        renderTable({ role: "admin", bookIssues: rows });
        expect(screen.getByRole("columnheader", { name: "Borrower" })).toBeInTheDocument();
        expect(screen.getByRole("cell", { name: "sam" })).toBeInTheDocument();
        expect(screen.queryByText("Herbert")).not.toBeInTheDocument();
    });

    it.each(["pending", "cancelled", "returned"])("should let a user delete a %s issue", (status) => {
        renderTable({ bookIssues: [issue({ status })] });

        fireEvent.click(deleteButton());
        expect(onDelete).not.toHaveBeenCalled();
        confirmDelete();

        expect(onDelete).toHaveBeenCalledWith({ id: "i1" });
    });

    it.each(["overdue", "public_hand"])("should not let a user delete a %s issue", (status) => {
        renderTable({ bookIssues: [issue({ status })] });

        expect(deleteButton()).toBeDisabled();
    });

    it.each(["overdue", "public_hand"])("should let an admin delete a %s issue", (status) => {
        useAuthContext.mockReturnValue({ user: { role: "admin" } });
        renderTable({ role: "admin", bookIssues: [issue({ status })] });

        fireEvent.click(deleteButton());
        confirmDelete();

        expect(onDelete).toHaveBeenCalledWith({ id: "i1" });
    });

    it("should only offer status updates in the admin table", () => {
        renderTable();

        expect(screen.queryByRole("button", { name: "update status" })).not.toBeInTheDocument();
    });

    it("should send the chosen status and close after success", async () => {
        renderTable({ role: "admin" });
        fireEvent.click(screen.getByRole("button", { name: "update status" }));

        fireEvent.change(screen.getByRole("combobox", { name: "Status" }), { target: { value: "returned" } });
        fireEvent.click(screen.getByRole("button", { name: "confirm" }));

        await waitFor(() =>
            expect(updateStatus).toHaveBeenCalledWith({ id: "i1", status: "returned" }, expect.anything())
        );
        expect(screen.getByRole("dialog")).toBeInTheDocument();

        const [, options] = updateStatus.mock.calls[0];
        act(() => options.onSuccess());
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("should require a status before updating", async () => {
        renderTable({ role: "admin" });
        fireEvent.click(screen.getByRole("button", { name: "update status" }));

        fireEvent.click(screen.getByRole("button", { name: "confirm" }));

        expect(await screen.findByText("Choose a status")).toBeInTheDocument();
        expect(updateStatus).not.toHaveBeenCalled();
    });

    it("should disable confirm while updating", () => {
        useUpdateBookIssueStatus.mockReturnValue({ mutate: updateStatus, isPending: true });
        renderTable({ role: "admin" });

        fireEvent.click(screen.getByRole("button", { name: "update status" }));

        expect(screen.getByRole("button", { name: "confirm" })).toBeDisabled();
    });
});
