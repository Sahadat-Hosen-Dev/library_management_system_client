import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { AxiosError } from "axios";
import api, { SESSION_EXPIRED_EVENT } from "../axios";

// adapters stand in for the network, so no request leaves the test
const ok = (config) => Promise.resolve({ data: "ok", status: 200, headers: {}, config });
const failWith = (status, beforeResponse) => (config) => {
    beforeResponse?.();
    return Promise.reject(new AxiosError("failed", "ERR_BAD_REQUEST", config, null, { status, config }));
};

const sentHeader = async (url) => {
    const response = await api.get(url, { adapter: ok });
    return response.config.headers.Authorization;
};

describe("api", () => {
    const onExpired = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
        window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    });

    afterEach(() => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired));

    describe("request", () => {
        it("should add the stored token", async () => {
            localStorage.setItem("access_token", "abc");

            expect(await sentHeader("/books")).toBe("Bearer abc");
        });

        it("should not add a header without a token", async () => {
            expect(await sentHeader("/books")).toBeUndefined();
        });

        it.each(["/auth/login", "/auth/register"])("should not send the token to %s", async (url) => {
            localStorage.setItem("access_token", "abc");

            expect(await sentHeader(url)).toBeUndefined();
        });
    });

    describe("response", () => {
        beforeEach(() => {
            localStorage.setItem("access_token", "abc");
            localStorage.setItem("user", "{}");
        });

        it("should end the session on a 401 for the current token", async () => {
            await expect(api.get("/books", { adapter: failWith(401) })).rejects.toThrow("failed");

            expect(localStorage.getItem("access_token")).toBeNull();
            expect(localStorage.getItem("user")).toBeNull();
            expect(onExpired).toHaveBeenCalledTimes(1);
        });

        it("should announce the end only once for repeated 401s", async () => {
            const adapter = failWith(401);

            await Promise.allSettled([api.get("/a", { adapter }), api.get("/b", { adapter })]);

            expect(onExpired).toHaveBeenCalledTimes(1);
        });

        it("should ignore a late 401 for an older token", async () => {
            const adapter = failWith(401, () => localStorage.setItem("access_token", "new"));

            await expect(api.get("/books", { adapter })).rejects.toThrow();

            expect(localStorage.getItem("access_token")).toBe("new");
            expect(onExpired).not.toHaveBeenCalled();
        });

        it("should ignore a 401 from login", async () => {
            await expect(api.post("/auth/login", {}, { adapter: failWith(401) })).rejects.toThrow();

            expect(localStorage.getItem("access_token")).toBe("abc");
            expect(onExpired).not.toHaveBeenCalled();
        });

        it("should keep the session on other errors", async () => {
            await expect(api.get("/books", { adapter: failWith(403) })).rejects.toThrow();

            expect(localStorage.getItem("access_token")).toBe("abc");
            expect(onExpired).not.toHaveBeenCalled();
        });
    });
});
