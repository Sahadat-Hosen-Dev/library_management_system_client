import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useApiMutation } from "../../../../hooks/useApiMutation";
import { updateProfileApi } from "../../../../api/user";
import { useAuthContext } from "../../../auth/hooks/useAuthContext";
import { useUpdateProfile } from "../useProfileMutations";

vi.mock("../../../../hooks/useApiMutation", () => ({ useApiMutation: vi.fn() }));
vi.mock("../../../../api/user", () => ({ updateProfileApi: vi.fn() }));
vi.mock("../../../auth/hooks/useAuthContext", () => ({ useAuthContext: vi.fn() }));

describe("useUpdateProfile", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        useAuthContext.mockReturnValue({ user: { _id: "u1" } });
        useApiMutation.mockReturnValue("mutation");
    });

    it("should set up the mutation and refresh everything that shows the user", () => {
        const { result } = renderHook(() => useUpdateProfile());

        expect(result.current).toBe("mutation");
        expect(useApiMutation).toHaveBeenCalledWith(expect.any(Function), {
            success: "Profile updated",
            failure: "Could not update profile",
            invalidate: [["profile"], ["users"], ["reviews"], ["bookIssues"]],
        });
    });

    it("should add the user id to the request", () => {
        renderHook(() => useUpdateProfile());
        const [request] = useApiMutation.mock.calls[0];

        request({ formData: "form" });

        expect(updateProfileApi).toHaveBeenCalledWith({ formData: "form", id: "u1" });
    });
});
