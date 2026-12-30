import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { toast } from "react-toastify";
import { useAuthContext } from "../../hooks/useAuthContext";
import LoginFormField from "../LoginFormField";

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

const login = vi.fn();

const type = (label, value) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });

const fillForm = ({ email = "a@b.com" } = {}) => {
    type("Email", email);
    type("Password", "secret");
};

const submit = () => fireEvent.click(screen.getByRole("button", { name: "Login" }));

describe("LoginFormField", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        login.mockResolvedValue({ success: true });
        useAuthContext.mockReturnValue({ login });
    });

    it("should show the heading, empty fields and an enabled button", () => {
        render(<LoginFormField />);

        expect(screen.getByRole("heading", { name: "Login Now" })).toBeInTheDocument();
        expect(screen.getByLabelText("Email")).toHaveValue("");
        expect(screen.getByLabelText("Password")).toHaveValue("");
        expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
        expect(screen.getByRole("button", { name: "Login" })).toBeEnabled();
    });

    it("should require every field and not log in", async () => {
        render(<LoginFormField />);

        submit();

        expect(await screen.findByText("Email is required")).toBeInTheDocument();
        expect(screen.getByText("Password is required")).toBeInTheDocument();
        expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
        expect(login).not.toHaveBeenCalled();
    });

    it.each(["abc", "abc@", "abc@mail", "a b@mail.com"])("should reject the email %s", async (email) => {
        render(<LoginFormField />);

        fillForm({ email });
        submit();

        expect(await screen.findByText("Invalid email address")).toBeInTheDocument();
        expect(login).not.toHaveBeenCalled();
    });

    it("should disable the button while the request is running", async () => {
        let finish;
        login.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
        render(<LoginFormField />);
        const button = screen.getByRole("button", { name: "Login" });

        fillForm();
        submit();
        await waitFor(() => expect(button).toBeDisabled());

        submit();
        expect(login).toHaveBeenCalledTimes(1);

        await act(async () => finish({ success: false, message: "Failed" }));
        expect(button).toBeEnabled();
    });

    it("should log in with the typed values and show a success toast", async () => {
        render(<LoginFormField />);

        fillForm();
        submit();

        await waitFor(() => expect(toast.success).toHaveBeenCalledWith("Login successfully!"));
        expect(login).toHaveBeenCalledWith({ email: "a@b.com", password: "secret" });
        expect(toast.error).not.toHaveBeenCalled();
    });

    it("should show the error message when login fails", async () => {
        login.mockResolvedValue({ success: false, message: "Wrong password" });
        render(<LoginFormField />);

        fillForm();
        submit();

        await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Wrong password"));
        expect(toast.success).not.toHaveBeenCalled();
    });
});
