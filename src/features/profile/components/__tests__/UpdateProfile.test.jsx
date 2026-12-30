import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import UpdateProfile from "../UpdateProfile";

vi.mock("../UpdateProfileForm", () => ({
    default: ({ profile, handleClose }) => <button onClick={handleClose}>form {profile.username}</button>,
}));

describe("UpdateProfile", () => {
    it("should show the title and pass the profile and handleClose to the form", () => {
        const handleClose = vi.fn();
        render(<UpdateProfile profile={{ username: "sam" }} handleClose={handleClose} />);

        fireEvent.click(screen.getByRole("button", { name: "form sam" }));

        expect(screen.getByText("Update your profile")).toBeInTheDocument();
        expect(handleClose).toHaveBeenCalledTimes(1);
    });
});
