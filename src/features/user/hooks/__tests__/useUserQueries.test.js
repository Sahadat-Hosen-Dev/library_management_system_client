import { describe, it, expect, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { getAllUsers } from "../../../../api/user";
import { useUsers } from "../useUserQueries";

// useQuery hands back its options so they can be checked
vi.mock("@tanstack/react-query", () => ({
    useQuery: (options) => options,
    keepPreviousData: "keepPreviousData",
}));
vi.mock("../../../../api/user", () => ({ getAllUsers: vi.fn() }));

describe("useUsers", () => {
    it("should query the users and keep previous data", () => {
        const { result } = renderHook(() => useUsers({ page: 2 }));
        result.current.queryFn();

        expect(result.current.queryKey).toEqual(["users", "list", { page: 2 }]);
        expect(result.current.placeholderData).toBe("keepPreviousData");
        expect(getAllUsers).toHaveBeenCalledWith({ params: { page: 2 } });
    });
});
