import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useUpdateProfile } from "../../hooks/useProfileMutations";
import UpdateProfileForm from "../UpdateProfileForm";

vi.mock("../../hooks/useProfileMutations", () => ({ useUpdateProfile: vi.fn() }));
vi.mock("../../../../components/ui/InputField", () => ({
    default: ({ label, size, fullWidth, slotProps, ...props }) => (
        <input aria-label={label} {...props} />
    ),
}));
vi.mock("../../../../components/ui/ButtonField", () => ({
    default: ({ children, disabled }) => <button disabled={disabled}>{children}</button>,
}));

const updateProfile = vi.fn();
const handleClose = vi.fn();

const type = (label, value) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
const submit = () => fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
const sentValues = () => Object.fromEntries(updateProfile.mock.calls[0][0].formData);

describe("UpdateProfileForm", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        useUpdateProfile.mockReturnValue({ mutate: updateProfile, isPending: false });
    });

    it("should send the typed fields under their API names", async () => {
        render(<UpdateProfileForm handleClose={handleClose} />);
        type("Username", "sam");
        type("First Name", "Sam");
        type("Last Name", "Lee");
        type("Phone", "123");
        type("City", "Dhaka");
        type("Village", "Savar");
        type("Date of Birth", "2000-01-31");

        submit();

        await waitFor(() => expect(updateProfile).toHaveBeenCalledTimes(1));
        expect(sentValues()).toEqual({
            username: "sam",
            firstName: "Sam",
            lastName: "Lee",
            phone: "123",
            city: "Dhaka",
            village: "Savar",
            dateOfBirth: "2000-01-31",
        });
        expect(handleClose).not.toHaveBeenCalled();
    });

    it("should leave out untouched fields", async () => {
        render(<UpdateProfileForm handleClose={handleClose} />);
        type("City", "Dhaka");

        submit();

        await waitFor(() => expect(updateProfile).toHaveBeenCalledTimes(1));
        expect(sentValues()).toEqual({ city: "Dhaka" });
    });

    it("should start with the current profile and send only what was changed", async () => {
        const current = {
            username: "sam",
            profile: { city: "Dhaka", dateOfBirth: "2000-01-31T00:00:00.000Z" },
        };
        render(<UpdateProfileForm profile={current} handleClose={handleClose} />);
        expect(screen.getByLabelText("Username")).toHaveValue("sam");
        expect(screen.getByLabelText("City")).toHaveValue("Dhaka");
        expect(screen.getByLabelText("Date of Birth")).toHaveValue("2000-01-31");
        type("City", "Savar");

        submit();

        await waitFor(() => expect(updateProfile).toHaveBeenCalledTimes(1));
        expect(sentValues()).toEqual({ city: "Savar" });
    });

    it("should close after a successful update", async () => {
        updateProfile.mockImplementation((variables, { onSuccess }) => onSuccess());
        render(<UpdateProfileForm handleClose={handleClose} />);

        submit();

        await waitFor(() => expect(handleClose).toHaveBeenCalledTimes(1));
    });

    it("should disable submit while updating", () => {
        useUpdateProfile.mockReturnValue({ mutate: updateProfile, isPending: true });
        render(<UpdateProfileForm handleClose={handleClose} />);

        expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled();
    });
});
