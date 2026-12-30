import { useState } from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ModalUi from "../ModalUi";

const renderOpenModal = () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();
    render(
        <ModalUi open={true} handleClose={handleClose}>
            <p>Modal content</p>
        </ModalUi>
    );
    return { user, handleClose };
};

// behaves like the screens that use ModalUi: they own the open state
const ModalWithTrigger = () => {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button onClick={() => setOpen(true)}>Open</button>
            <ModalUi open={open} handleClose={() => setOpen(false)}>
                <p>Modal content</p>
            </ModalUi>
        </>
    );
};

describe("ModalUi", () => {
    describe("closed", () => {
        it("renders neither the content nor the Close button", () => {
            render(
                <ModalUi open={false} handleClose={vi.fn()}>
                    <p>Modal content</p>
                </ModalUi>
            );

            expect(screen.queryByText("Modal content")).not.toBeInTheDocument();
            expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument();
        });
    });

    describe("open", () => {
        it("shows the children and the Close button", () => {
            renderOpenModal();

            expect(screen.getByText("Modal content")).toBeInTheDocument();
            expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
        });
    });

    describe("user interaction", () => {
        it("calls handleClose when the Close button is clicked", async () => {
            const { user, handleClose } = renderOpenModal();

            await user.click(screen.getByRole("button", { name: "Close" }));

            expect(handleClose).toHaveBeenCalledTimes(1);
        });

        it("calls handleClose when Escape is pressed", async () => {
            const { user, handleClose } = renderOpenModal();

            await user.keyboard("{Escape}");

            expect(handleClose).toHaveBeenCalledTimes(1);
        });

        it("calls handleClose when the backdrop is clicked", async () => {
            const { user, handleClose } = renderOpenModal();

            // the backdrop has no role or label, so a class is the only way in
            await user.click(document.querySelector(".MuiBackdrop-root"));

            expect(handleClose).toHaveBeenCalledTimes(1);
        });

        it("does not call handleClose when the content is clicked", async () => {
            const { user, handleClose } = renderOpenModal();

            await user.click(screen.getByText("Modal content"));

            expect(handleClose).not.toHaveBeenCalled();
        });
    });

    describe("with the parent owning the open state", () => {
        it("opens from a button and disappears after Close", async () => {
            const user = userEvent.setup();
            render(<ModalWithTrigger />);

            await user.click(screen.getByRole("button", { name: "Open" }));
            expect(await screen.findByText("Modal content")).toBeInTheDocument();

            await user.click(screen.getByRole("button", { name: "Close" }));
            await waitFor(() => expect(screen.queryByText("Modal content")).not.toBeInTheDocument());
        });
    });
});
