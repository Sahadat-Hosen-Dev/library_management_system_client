import { describe, it, expect } from "vitest";
import { bookKeys } from "../bookKeys";

describe("bookKeys", () => {
    it("should build the list and detail keys under the books key", () => {
        expect(bookKeys.all).toEqual(["books"]);
        expect(bookKeys.list({ page: 1 })).toEqual(["books", "list", { page: 1 }]);
        expect(bookKeys.detail("b1")).toEqual(["books", "detail", "b1"]);
    });
});
