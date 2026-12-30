import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ButtonField from "../ButtonField";

describe("ButtonField", () => {
    const renderInForm = (ui) => {
        const handleSubmit = vi.fn((event) => event.preventDefault());
        render(<form onSubmit={handleSubmit}>{ui}</form>);
        return handleSubmit;
    };

    it("should render its children as the button label", () => {
        render(<ButtonField>Save</ButtonField>);

        expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    });

    it("should apply the default props", () => {
        render(<ButtonField>Save</ButtonField>);
        const button = screen.getByRole("button", { name: "Save" });

        expect(button).toHaveAttribute("type", "submit");
        expect(button).toBeEnabled();
        expect(button).toHaveClass("MuiButton-contained", "MuiButton-sizeMedium", "MuiButton-colorSuccess");
    });

    it("should let props override the defaults", () => {
        render(
            <ButtonField type="button" variant="outlined" size="small" color="error">
                Save
            </ButtonField>
        );
        const button = screen.getByRole("button", { name: "Save" });

        expect(button).toHaveAttribute("type", "button");
        expect(button).toHaveClass("MuiButton-outlined", "MuiButton-sizeSmall", "MuiButton-colorError");
    });

    it("should submit the surrounding form by default", () => {
        const handleSubmit = renderInForm(<ButtonField>Save</ButtonField>);

        fireEvent.click(screen.getByRole("button", { name: "Save" }));

        expect(handleSubmit).toHaveBeenCalledTimes(1);
    });

    it('should not submit the form when type is "button"', () => {
        const handleSubmit = renderInForm(<ButtonField type="button">Save</ButtonField>);

        fireEvent.click(screen.getByRole("button", { name: "Save" }));

        expect(handleSubmit).not.toHaveBeenCalled();
    });

    it("should call onClick when clicked", () => {
        const handleClick = vi.fn();
        render(<ButtonField onClick={handleClick}>Save</ButtonField>);

        fireEvent.click(screen.getByRole("button", { name: "Save" }));

        expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it("should be disabled and ignore clicks when disabled", () => {
        const handleClick = vi.fn();
        render(<ButtonField disabled onClick={handleClick}>Save</ButtonField>);
        const button = screen.getByRole("button", { name: "Save" });

        fireEvent.click(button);

        expect(button).toBeDisabled();
        expect(handleClick).not.toHaveBeenCalled();
    });

    it("should forward other props to the button", () => {
        render(<ButtonField fullWidth aria-label="Save changes">Save</ButtonField>);

        expect(screen.getByRole("button", { name: "Save changes" })).toHaveClass("MuiButton-fullWidth");
    });
});
