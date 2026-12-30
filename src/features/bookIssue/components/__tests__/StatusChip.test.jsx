import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import StatusChip from "../StatusChip";

describe("StatusChip", () => {
    it.each([
        ["pending", "Pending"],
        ["public_hand", "Own hand"],
        ["overdue", "Overdue"],
        ["returned", "Returned"],
        ["cancelled", "Cancelled"],
    ])("should show %s as %s", (status, label) => {
        render(<StatusChip status={status} />);

        expect(screen.getByText(label)).toBeInTheDocument();
    });

    it("should show an unknown status as it is, and N/A without one", () => {
        const { rerender } = render(<StatusChip status="lost" />);
        expect(screen.getByText("lost")).toBeInTheDocument();

        rerender(<StatusChip />);
        expect(screen.getByText("N/A")).toBeInTheDocument();
    });
});
