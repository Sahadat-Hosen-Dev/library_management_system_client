import { describe, it, expect } from "vitest";
import { profileKeys } from "../profileKeys";

describe("profileKeys", () => {
    it("should build the detail key under the profile key", () => {
        expect(profileKeys.all).toEqual(["profile"]);
        expect(profileKeys.detail("u1")).toEqual(["profile", "detail", "u1"]);
    });
});
