import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import UpdateProfile from "../UpdateProfile";

vi.mock("../UpdateProfileForm", () => ({
    default: ({ handleClose }) => <button onClick={handleClose}>form</button>,
}));

describe("UpdateProfile", () => {
    it("should show the title and give the form handleClose", () => {
        const handleClose = vi.fn();
        render(<UpdateProfile handleClose={handleClose} />);

        fireEvent.click(screen.getByRole("button", { name: "form" }));

        expect(screen.getByText("Update your profile")).toBeInTheDocument();
        expect(handleClose).toHaveBeenCalledTimes(1);
    });
});
