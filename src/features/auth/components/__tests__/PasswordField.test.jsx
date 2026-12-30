import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import PasswordField from "../PasswordField";

vi.mock("../../../../components/ui/InputField", () => ({
    default: ({ label, type, slotProps, ...props }) => (
        <>
            <input aria-label={label} type={type} {...props} />
            {slotProps.input.endAdornment}
        </>
    ),
}));

describe("PasswordField", () => {
    it("should hide the password until asked to show it", () => {
        render(<PasswordField label="Password" />);
        const input = screen.getByLabelText("Password");
        expect(input).toHaveAttribute("type", "password");

        fireEvent.click(screen.getByRole("button", { name: "Show password" }));
        expect(input).toHaveAttribute("type", "text");

        fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
        expect(input).toHaveAttribute("type", "password");
    });
});
