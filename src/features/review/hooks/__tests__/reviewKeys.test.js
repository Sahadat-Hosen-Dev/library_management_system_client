import { describe, it, expect } from "vitest";
import { reviewKeys } from "../reviewKeys";

describe("reviewKeys", () => {
    it("should build the list key under the reviews key", () => {
        expect(reviewKeys.all).toEqual(["reviews"]);
        expect(reviewKeys.list("b1", { page: 1 })).toEqual(["reviews", "list", "b1", { page: 1 }]);
    });
});
