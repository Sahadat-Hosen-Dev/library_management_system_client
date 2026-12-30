import { describe, it, expect, vi, beforeEach } from "vitest";
import api from "../axios";
import { getUserProfile, updateProfileApi, getAllUsers, deleteUserApi } from "../user";

vi.mock("../axios", () => ({
    default: { get: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

describe("user api", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        Object.values(api).forEach((method) => method.mockResolvedValue({ data: "result" }));
    });

    it("should get a profile", async () => {
        await expect(getUserProfile({ id: "u1" })).resolves.toBe("result");

        expect(api.get).toHaveBeenCalledWith("/users/u1");
    });

    it("should update a profile without a time limit", async () => {
        await expect(updateProfileApi({ id: "u1", formData: "form" })).resolves.toBe("result");

        expect(api.patch).toHaveBeenCalledWith("/users/u1", "form", { timeout: 0 });
    });

    it.each([
        ["", undefined],
        ["admin", "admin"],
    ])("should get the users with search %j", async (search, sent) => {
        await expect(getAllUsers({ params: { page: 1, search } })).resolves.toBe("result");

        expect(api.get).toHaveBeenCalledWith("/users", { params: { page: 1, search: sent } });
    });

    it("should delete a user", async () => {
        await expect(deleteUserApi({ id: "u1" })).resolves.toBe("result");

        expect(api.delete).toHaveBeenCalledWith("/users/u1");
    });
});
