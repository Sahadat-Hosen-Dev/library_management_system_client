import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import api from "../axios";
import { loginUser, registerUser } from "../authApi";

// axios.js has a default export, so the mock needs a "default" key
vi.mock("../axios", () => ({
    default: { post: vi.fn() },
}));

const success = { data: { data: { access_token: "token-123" } } };
const serverError = (message) => ({ response: { data: { message } } });

describe("authApi", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        // the API logs every failure; keep the test output clean
        vi.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe.each([
        {
            name: "loginUser",
            request: loginUser,
            url: "/auth/login",
            body: { email: "a@b.com", password: "secret" },
            fallback: "Login Failed",
        },
        {
            name: "registerUser",
            request: registerUser,
            url: "/auth/register",
            body: { username: "sam", email: "a@b.com", password: "secret" },
            fallback: "Registration failed",
        },
    ])("$name", ({ request, url, body, fallback }) => {
        it("posts the details and returns the access token", async () => {
            api.post.mockResolvedValue(success);

            await expect(request(body)).resolves.toBe("token-123");

            expect(api.post).toHaveBeenCalledWith(url, body);
        });

        it("throws the server's message", async () => {
            api.post.mockRejectedValue(serverError("Email already used"));

            await expect(request(body)).rejects.toBe("Email already used");
        });

        it("throws a fallback message when there is no response", async () => {
            api.post.mockRejectedValue(new Error("Network Error"));

            await expect(request(body)).rejects.toBe(fallback);
        });
    });
});
