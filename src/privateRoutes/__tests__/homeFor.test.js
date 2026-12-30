import { describe, it, expect } from "vitest";
import { homeFor } from "../homeFor";

describe("homeFor", () => {
    it("should send an admin to the dashboard", () => {
        expect(homeFor({ role: "admin" })).toBe("/admin/dashboard");
    });

    it.each([{ role: "user" }, null, undefined])("should send %j to the home page", (user) => {
        expect(homeFor(user)).toBe("/");
    });
});
