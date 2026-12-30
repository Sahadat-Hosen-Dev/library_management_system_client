import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { toast } from "react-toastify";
import { useApiMutation } from "../useApiMutation";

const invalidateQueries = vi.hoisted(() => vi.fn());

// useMutation hands back its options so the callbacks can be called
vi.mock("@tanstack/react-query", () => ({
    useMutation: (options) => options,
    useQueryClient: () => ({ invalidateQueries }),
}));
vi.mock("react-toastify", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const apiFn = vi.fn();
const options = () =>
    renderHook(() =>
        useApiMutation(apiFn, { success: "Saved", failure: "Could not save", invalidate: [["a"], ["b"]] })
    ).result.current;

const httpError = ({ status, message, token }) => ({
    response: { status, data: { message } },
    config: { headers: token ? { Authorization: `Bearer ${token}` } : {} },
});

describe("useApiMutation", () => {
    beforeEach(() => vi.clearAllMocks());

    it("should pass the variables to the API function", () => {
        apiFn.mockReturnValue("result");

        expect(options().mutationFn({ id: 1 })).toBe("result");
        expect(apiFn).toHaveBeenCalledWith({ id: 1 });
    });

    it("should show the success message and refresh every key", async () => {
        await options().onSuccess();

        expect(toast.success).toHaveBeenCalledWith("Saved");
        expect(invalidateQueries.mock.calls).toEqual([[{ queryKey: ["a"] }], [{ queryKey: ["b"] }]]);
    });

    it("should show the server's message", () => {
        options().onError(httpError({ status: 400, message: "Out of stock" }));

        expect(toast.error).toHaveBeenCalledWith("Out of stock");
    });

    it("should show the fallback without a response", () => {
        options().onError(new Error("Network Error"));

        expect(toast.error).toHaveBeenCalledWith("Could not save");
    });

    it("should stay quiet on an expired session", () => {
        options().onError(httpError({ status: 401, message: "Expired", token: "abc" }));

        expect(toast.error).not.toHaveBeenCalled();
    });

    it("should report a 401 when no token was sent", () => {
        options().onError(httpError({ status: 401, message: "Please log in" }));

        expect(toast.error).toHaveBeenCalledWith("Please log in");
    });
});
