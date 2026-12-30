import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { getUserProfile } from "../../../../api/user";
import { useAuthContext } from "../../../auth/hooks/useAuthContext";
import { useProfile } from "../useProfileQueries";

// useQuery hands back its options so they can be checked
vi.mock("@tanstack/react-query", () => ({ useQuery: (options) => options }));
vi.mock("../../../../api/user", () => ({ getUserProfile: vi.fn() }));
vi.mock("../../../auth/hooks/useAuthContext", () => ({ useAuthContext: vi.fn() }));

describe("useProfile", () => {
    beforeEach(() => vi.clearAllMocks());

    it("should query the logged-in user's profile", () => {
        useAuthContext.mockReturnValue({ user: { _id: "u1" } });

        const { result } = renderHook(() => useProfile());
        result.current.queryFn();

        expect(result.current.queryKey).toEqual(["profile", "detail", "u1"]);
        expect(result.current.enabled).toBe(true);
        expect(getUserProfile).toHaveBeenCalledWith({ id: "u1" });
    });

    it("should be disabled without a user", () => {
        useAuthContext.mockReturnValue({ user: null });

        const { result } = renderHook(() => useProfile());

        expect(result.current.enabled).toBe(false);
    });
});
