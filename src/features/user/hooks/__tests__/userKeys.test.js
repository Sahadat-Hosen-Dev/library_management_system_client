import { describe, it, expect } from "vitest";
import { userKeys } from "../userKeys";

describe("userKeys", () => {
    it("should build the list key under the users key", () => {
        expect(userKeys.all).toEqual(["users"]);
        expect(userKeys.list({ page: 1 })).toEqual(["users", "list", { page: 1 }]);
    });
});
