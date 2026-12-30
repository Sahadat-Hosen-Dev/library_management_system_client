import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { loginUser, registerUser } from "../../../api/authApi";
import { fakeToken } from "../../../test/fakeToken";
import { AuthContext } from "../AuthProvider";
import { useAuthContext } from "../hooks/useAuthContext";

vi.mock("../../../api/authApi", () => ({
    loginUser: vi.fn(),
    registerUser: vi.fn(),
}));

const renderAuthHook = (state = { access_token: null, user: null }) => {
    const dispatch = vi.fn();
    const wrapper = ({ children }) => (
        <AuthContext.Provider value={{ state, dispatch }}>{children}</AuthContext.Provider>
    );
    const { result } = renderHook(() => useAuthContext(), { wrapper });
    return { result, dispatch };
};

const token = fakeToken({ _id: "1", role: "user" });
const credentials = { username: "sam", email: "a@b.com", password: "secret" };

describe("useAuthContext", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("should expose the token and user from the context", () => {
        const user = { _id: "1" };
        const { result } = renderAuthHook({ access_token: "abc", user });

        expect(result.current.access_token).toBe("abc");
        expect(result.current.user).toBe(user);
    });

    describe("login", () => {
        it("should dispatch LOGIN and return the decoded user", async () => {
            loginUser.mockResolvedValue(token);
            const { result, dispatch } = renderAuthHook();

            const response = await act(() => result.current.login(credentials));

            expect(loginUser).toHaveBeenCalledWith({ email: "a@b.com", password: "secret" });
            expect(dispatch).toHaveBeenCalledWith({ type: "LOGIN", payload: token });
            expect(response).toEqual({ success: true, user: { _id: "1", role: "user" } });
        });

        it("should return the error message without dispatching", async () => {
            loginUser.mockRejectedValue("Wrong password");
            const { result, dispatch } = renderAuthHook();

            const response = await act(() => result.current.login(credentials));

            expect(response).toEqual({ success: false, message: "Wrong password" });
            expect(dispatch).not.toHaveBeenCalled();
        });

        it("should fail when the server returns an unreadable token", async () => {
            loginUser.mockResolvedValue("not-a-token");
            const { result, dispatch } = renderAuthHook();

            const response = await act(() => result.current.login(credentials));

            expect(response).toEqual({ success: false, message: "Login Failed" });
            expect(dispatch).not.toHaveBeenCalled();
        });

        it("should use a default message for a non-string error", async () => {
            loginUser.mockRejectedValue(new Error("Network Error"));
            const { result, dispatch } = renderAuthHook();

            const response = await act(() => result.current.login(credentials));

            expect(response).toEqual({ success: false, message: "Login Failed" });
            expect(dispatch).not.toHaveBeenCalled();
        });
    });

    describe("register", () => {
        it("should fail when the server returns an unreadable token", async () => {
            registerUser.mockResolvedValue("not-a-token");
            const { result, dispatch } = renderAuthHook();

            const response = await act(() => result.current.register(credentials));

            expect(response).toEqual({ success: false, message: "Registration failed" });
            expect(dispatch).not.toHaveBeenCalled();
        });

        it("should dispatch REGISTER with the token", async () => {
            registerUser.mockResolvedValue(token);
            const { result, dispatch } = renderAuthHook();

            const response = await act(() => result.current.register(credentials));

            expect(registerUser).toHaveBeenCalledWith(credentials);
            expect(dispatch).toHaveBeenCalledWith({ type: "REGISTER", payload: token });
            expect(response).toEqual({ success: true });
        });

        it("should return the error message without dispatching", async () => {
            registerUser.mockRejectedValue("Email already used");
            const { result, dispatch } = renderAuthHook();

            const response = await act(() => result.current.register(credentials));

            expect(response).toEqual({ success: false, message: "Email already used" });
            expect(dispatch).not.toHaveBeenCalled();
        });

        it("should use a default message for a non-string error", async () => {
            registerUser.mockRejectedValue(new Error("Network Error"));
            const { result, dispatch } = renderAuthHook();

            const response = await act(() => result.current.register(credentials));

            expect(response).toEqual({ success: false, message: "Registration failed" });
            expect(dispatch).not.toHaveBeenCalled();
        });
    });

    it("should dispatch LOGOUT on logout", () => {
        const { result, dispatch } = renderAuthHook();

        act(() => result.current.logout());

        expect(dispatch).toHaveBeenCalledWith({ type: "LOGOUT" });
    });
});
