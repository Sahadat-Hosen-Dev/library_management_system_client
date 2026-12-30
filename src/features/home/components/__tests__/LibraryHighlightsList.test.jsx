import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import LibraryHighlightsList from "../LibraryHighlightsList";

describe("LibraryHighlightsList", () => {
    it("should list every highlight", () => {
        render(<LibraryHighlightsList />);

        expect(screen.getByRole("heading", { name: "Why Choose Our Library?" })).toBeInTheDocument();
        expect(screen.getAllByRole("listitem")).toHaveLength(6);
    });

    it("should show the emoji apart from its text", () => {
        render(<LibraryHighlightsList />);

        expect(screen.getByText("✅")).toBeInTheDocument();
        expect(screen.getByText("📘")).toBeInTheDocument();
        expect(screen.getByText("Anyone can borrow books without paying any fees.")).toBeInTheDocument();
    });
});
