import { createRef } from "react";
import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import InputField from "../InputField";

const input = () => screen.getByRole("textbox", { name: "Email" });

describe("InputField", () => {
    it("should render a labelled text input with the value", () => {
        render(<InputField name="email" label="Email" value="a@b.com" onChange={() => {}} />);

        expect(input()).toHaveValue("a@b.com");
        expect(input()).toHaveAttribute("type", "text");
        expect(input()).toHaveAttribute("name", "email");
        expect(input()).toHaveAttribute("id", "email");
    });

    it("should use the given type", () => {
        render(<InputField name="password" label="Password" type="password" />);

        expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
    });

    it("should report changes and blur", () => {
        const onChange = vi.fn();
        const onBlur = vi.fn();
        render(<InputField label="Email" onChange={onChange} onBlur={onBlur} />);

        fireEvent.change(input(), { target: { value: "x" } });
        fireEvent.blur(input());

        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onBlur).toHaveBeenCalledTimes(1);
    });

    it("should show the error and helper text", () => {
        render(<InputField label="Email" error helperText="Email is required" />);

        expect(input()).toHaveAttribute("aria-invalid", "true");
        expect(screen.getByText("Email is required")).toBeInTheDocument();
    });

    it("should give inputRef the input element", () => {
        const inputRef = createRef();
        render(<InputField label="Email" inputRef={inputRef} />);

        expect(inputRef.current).toBe(input());
    });

  it("should give a plain ref the input, as react-hook-form passes it", () => {
    const ref = createRef();
    render(<InputField label="Name" ref={ref} />);
    expect(ref.current).toBe(screen.getByRole("textbox"));
  });
});
