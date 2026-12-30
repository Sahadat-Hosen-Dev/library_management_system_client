import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Summary from "../Summary";

vi.mock("../../../../components/ui/TextField", () => ({
    default: ({ children }) => <p>{children}</p>,
}));

describe("Summary", () => {
    it("should say when there is no summary", () => {
        render(<Summary book={{}} />);

        expect(screen.getByText("No summary yet.")).toBeInTheDocument();
    });

    it("should show the heading and the book summary", () => {
        render(<Summary book={{ summary: "A desert planet." }} />);

        expect(screen.getByText("Summary")).toBeInTheDocument();
        expect(screen.getByText("A desert planet.")).toBeInTheDocument();
    });
});
