import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ConfirmDialog from "../ConfirmDialog";

vi.mock("../ModalUi", () => ({
  default: ({ open, handleClose, children }) =>
    open ? (
      <div role="dialog">
        {children}
        <button onClick={handleClose}>Close</button>
      </div>
    ) : null,
}));

describe("ConfirmDialog", () => {
  const onConfirm = vi.fn();
  const handleClose = vi.fn();
  const renderDialog = (open = true) =>
    render(
      <ConfirmDialog
        open={open}
        message="Delete this?"
        onConfirm={onConfirm}
        handleClose={handleClose}
      />,
    );

  beforeEach(() => vi.clearAllMocks());

  it("should show nothing while closed", () => {
    renderDialog(false);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("should close and confirm on Delete", () => {
    renderDialog();
    expect(screen.getByText("Delete this?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(handleClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("should not confirm when closed without deleting", () => {
    renderDialog();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(handleClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
