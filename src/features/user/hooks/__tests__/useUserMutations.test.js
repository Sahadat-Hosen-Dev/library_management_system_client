import { describe, it, expect, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useApiMutation } from "../../../../hooks/useApiMutation";
import { deleteUserApi } from "../../../../api/user";
import { useDeleteUser } from "../useUserMutations";

vi.mock("../../../../hooks/useApiMutation", () => ({ useApiMutation: vi.fn() }));
vi.mock("../../../../api/user", () => ({ deleteUserApi: vi.fn() }));

describe("useDeleteUser", () => {
    it("should set up and return the delete mutation", () => {
        useApiMutation.mockReturnValue("mutation");

        const { result } = renderHook(() => useDeleteUser());

        expect(useApiMutation).toHaveBeenCalledWith(deleteUserApi, {
            success: "User deleted",
            failure: "Could not delete user",
            invalidate: [["users"]],
        });
        expect(result.current).toBe("mutation");
    });
});
