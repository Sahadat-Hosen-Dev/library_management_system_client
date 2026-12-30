import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import BookFilters from "../BookFilters";

const renderFilters = (props) =>
    render(<BookFilters text="" status="all" onTextChange={vi.fn()} onStatusChange={vi.fn()} {...props} />);

describe("BookFilters", () => {
    it("should report typed text", () => {
        const onTextChange = vi.fn();
        renderFilters({ onTextChange });

        fireEvent.change(screen.getByRole("searchbox", { name: "Search books" }), { target: { value: "dune" } });

        expect(onTextChange).toHaveBeenCalledWith("dune");
    });

    it("should mark the chosen status", () => {
        renderFilters({ status: "available" });

        expect(screen.getByRole("button", { name: "Available" })).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "false");
    });

    it("should report a chosen status", () => {
        const onStatusChange = vi.fn();
        renderFilters({ onStatusChange });

        fireEvent.click(screen.getByRole("button", { name: "Out of stock" }));

        expect(onStatusChange).toHaveBeenCalledWith("out_of_stock");
    });
});
