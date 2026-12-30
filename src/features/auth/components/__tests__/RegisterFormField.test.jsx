import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { toast } from "react-toastify";
import { useAuthContext } from "../../hooks/useAuthContext";
import RegisterFormField from "../RegisterFormField";

vi.mock("../../hooks/useAuthContext", () => ({
    useAuthContext: vi.fn(),
}));

vi.mock("react-toastify", () => ({
    toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("../../../../components/ui/InputField", () => ({
    default: ({ label, error, helperText, ...props }) => (
        <>
            <label htmlFor={props.name}>{label}</label>
            <input id={props.name} aria-invalid={error} {...props} />
            {helperText && <span>{helperText}</span>}
        </>
    ),
}));

vi.mock("../PasswordField", () => ({
    default: ({ label, error, helperText, ...props }) => (
        <>
            <label htmlFor={props.name}>{label}</label>
            <input id={props.name} type="password" aria-invalid={error} {...props} />
            {helperText && <span>{helperText}</span>}
        </>
    ),
}));

vi.mock("../../../../components/ui/ButtonField", () => ({
    default: ({ children, type, disabled }) => (
        <button type={type} disabled={disabled}>{children}</button>
    ),
}));

const register = vi.fn();

const type = (label, value) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });

const fillForm = ({ email = "a@b.com" } = {}) => {
    type("Username", "sam");
    type("Email", email);
    type("Password", "secret");
};

const submit = () => fireEvent.click(screen.getByRole("button", { name: "Register" }));

describe("RegisterFormField", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        register.mockResolvedValue({ success: true });
        useAuthContext.mockReturnValue({ register });
    });

    it("should show the heading, empty fields and an enabled button", () => {
        render(<RegisterFormField />);

        expect(screen.getByRole("heading", { name: "Register Now" })).toBeInTheDocument();
        expect(screen.getByLabelText("Username")).toHaveValue("");
        expect(screen.getByLabelText("Email")).toHaveValue("");
        expect(screen.getByLabelText("Password")).toHaveValue("");
        expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
        expect(screen.getByRole("button", { name: "Register" })).toBeEnabled();
    });

    it("should require every field and not register", async () => {
        render(<RegisterFormField />);

        submit();

        expect(await screen.findByText("Username is required")).toBeInTheDocument();
        expect(screen.getByText("Email is required")).toBeInTheDocument();
        expect(screen.getByText("Password is required")).toBeInTheDocument();
        expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
        expect(register).not.toHaveBeenCalled();
    });

    it.each(["abc", "abc@", "abc@mail", "a b@mail.com"])("should reject the email %s", async (email) => {
        render(<RegisterFormField />);

        fillForm({ email });
        submit();

        expect(await screen.findByText("Invalid email address")).toBeInTheDocument();
        expect(register).not.toHaveBeenCalled();
    });

    it("should disable the button while the request is running", async () => {
        let finish;
        register.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
        render(<RegisterFormField />);
        const button = screen.getByRole("button", { name: "Register" });

        fillForm();
        submit();
        await waitFor(() => expect(button).toBeDisabled());

        submit();
        expect(register).toHaveBeenCalledTimes(1);

        await act(async () => finish({ success: false, message: "Failed" }));
        expect(button).toBeEnabled();
    });

    it("should register with the typed values and show a success toast", async () => {
        render(<RegisterFormField />);

        fillForm();
        submit();

        await waitFor(() => expect(toast.success).toHaveBeenCalledWith("Registration successfully!"));
        expect(register).toHaveBeenCalledWith({ username: "sam", email: "a@b.com", password: "secret" });
        expect(toast.error).not.toHaveBeenCalled();
    });

    it("should show the error message when registration fails", async () => {
        register.mockResolvedValue({ success: false, message: "Email already used" });
        render(<RegisterFormField />);

        fillForm();
        submit();

        await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Email already used"));
        expect(toast.success).not.toHaveBeenCalled();
    });
});
