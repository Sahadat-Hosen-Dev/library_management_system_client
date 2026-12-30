import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useContext } from "react";
import { SESSION_EXPIRED_EVENT } from "../../../api/axios";
import { fakeToken } from "../../../test/fakeToken";

// vi.hoisted keeps the same mock functions even after vi.resetModules()
const mocks = vi.hoisted(() => ({
    navigate: vi.fn(),
    removeQueries: vi.fn(),
    toastError: vi.fn(),
}));

vi.mock("@tanstack/react-query", () => {
    const queryClient = { removeQueries: mocks.removeQueries };
    return { useQueryClient: () => queryClient };
});

vi.mock("react-router", () => ({
    useNavigate: () => mocks.navigate,
}));

vi.mock("react-toastify", () => ({
    toast: { error: mocks.toastError },
}));

const inOneHour = () => Math.floor(Date.now() / 1000) + 3600;
const anHourAgo = () => Math.floor(Date.now() / 1000) - 3600;
const validToken = () => fakeToken({ _id: "1", role: "user", exp: inOneHour() });

// AuthProvider reads localStorage when its module loads, so load it fresh
// after each test has prepared the storage
const renderProvider = async () => {
    vi.resetModules();
    const { AuthProvider, AuthContext } = await import("../AuthProvider");

    return renderHook(() => useContext(AuthContext), { wrapper: AuthProvider });
};

const changeStorageInAnotherTab = (key) =>
    act(() => {
        window.dispatchEvent(new StorageEvent("storage", { key }));
    });

const expireSession = () =>
    act(() => {
        window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    });

describe("AuthProvider", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
    });

    describe("stored session", () => {
        it("should be logged out when nothing is stored", async () => {
            localStorage.setItem("user", "stale");

            const { result } = await renderProvider();

            expect(result.current.state).toEqual({ access_token: null, user: null });
            expect(localStorage.getItem("user")).toBeNull();
        });

        it("should be logged in with a valid stored token", async () => {
            const token = validToken();
            localStorage.setItem("access_token", token);

            const { result } = await renderProvider();

            expect(result.current.state.access_token).toBe(token);
            expect(result.current.state.user).toMatchObject({ _id: "1", role: "user" });
        });

        it("should accept a stored token without an expiry", async () => {
            const token = fakeToken({ _id: "1" });
            localStorage.setItem("access_token", token);

            const { result } = await renderProvider();

            expect(result.current.state.access_token).toBe(token);
        });

        it.each([
            ["an expired", fakeToken({ _id: "1", exp: anHourAgo() })],
            ["an unreadable", "not-a-token"],
        ])("should remove %s token", async (_, token) => {
            localStorage.setItem("access_token", token);

            const { result } = await renderProvider();

            expect(result.current.state.access_token).toBeNull();
            expect(localStorage.getItem("access_token")).toBeNull();
        });
    });

    describe("actions", () => {
        it.each(["LOGIN", "REGISTER"])("should save the session on %s", async (type) => {
            const token = validToken();
            const { result } = await renderProvider();

            act(() => result.current.dispatch({ type, payload: token }));

            expect(result.current.state.access_token).toBe(token);
            expect(localStorage.getItem("access_token")).toBe(token);
            expect(JSON.parse(localStorage.getItem("user"))).toMatchObject({ _id: "1" });
        });

        it("should clear the session on LOGOUT", async () => {
            const { result } = await renderProvider();
            act(() => result.current.dispatch({ type: "LOGIN", payload: validToken() }));

            act(() => result.current.dispatch({ type: "LOGOUT" }));

            expect(result.current.state).toEqual({ access_token: null, user: null });
            expect(localStorage.getItem("access_token")).toBeNull();
            expect(localStorage.getItem("user")).toBeNull();
        });

        it("should throw for an unknown action", async () => {
            const { result } = await renderProvider();

            expect(() => act(() => result.current.dispatch({ type: "UNKNOWN" }))).toThrow(
                "Invalid action type"
            );
        });
    });

    describe("cached data", () => {
        it("should keep it while logged in and drop it on logout", async () => {
            localStorage.setItem("access_token", validToken());
            const { result } = await renderProvider();
            expect(mocks.removeQueries).not.toHaveBeenCalled();

            act(() => result.current.dispatch({ type: "LOGOUT" }));

            expect(mocks.removeQueries).toHaveBeenCalledWith({ type: "inactive" });
        });
    });

    describe("another tab", () => {
        it("should follow a login and then a logout", async () => {
            const { result } = await renderProvider();
            const token = validToken();

            localStorage.setItem("access_token", token);
            changeStorageInAnotherTab("access_token");
            expect(result.current.state.access_token).toBe(token);

            localStorage.removeItem("access_token");
            changeStorageInAnotherTab("access_token");
            expect(result.current.state.access_token).toBeNull();
        });

        it("should follow a cleared storage", async () => {
            localStorage.setItem("access_token", validToken());
            const { result } = await renderProvider();

            localStorage.clear();
            changeStorageInAnotherTab(null);

            expect(result.current.state.access_token).toBeNull();
        });

        it("should ignore changes to other keys", async () => {
            const { result } = await renderProvider();

            localStorage.setItem("access_token", validToken());
            changeStorageInAnotherTab("theme");

            expect(result.current.state.access_token).toBeNull();
        });
    });

    describe("session expired", () => {
        it("should log out, show a message and go to the login page", async () => {
            localStorage.setItem("access_token", validToken());
            const { result } = await renderProvider();

            expireSession();

            expect(result.current.state.access_token).toBeNull();
            expect(mocks.toastError).toHaveBeenCalledWith("Session expired, please log in again");
            expect(mocks.navigate).toHaveBeenCalledWith("/login", { replace: true });
        });
    });

    it("should stop listening after unmount", async () => {
        const { unmount } = await renderProvider();
        unmount();

        // a handled storage event would remove this leftover key
        localStorage.setItem("user", "stale");
        changeStorageInAnotherTab("access_token");
        expireSession();

        expect(localStorage.getItem("user")).toBe("stale");
        expect(mocks.toastError).not.toHaveBeenCalled();
        expect(mocks.navigate).not.toHaveBeenCalled();
    });
});
