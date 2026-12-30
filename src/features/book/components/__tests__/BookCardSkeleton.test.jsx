import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import BookCardSkeleton from "../BookCardSkeleton";

describe("BookCardSkeleton", () => {
    it("should show the asked number of placeholder cards", () => {
        render(<BookCardSkeleton count={3} />);

        expect(screen.getByRole("status", { name: "Loading books" }).children).toHaveLength(3);
    });
});
