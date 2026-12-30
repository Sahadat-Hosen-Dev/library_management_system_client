import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import Footer from "../Footer";

describe("Footer", () => {
    afterEach(() => vi.useRealTimers());

    it("should show the current year", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2031, 5, 1));

        render(<Footer />);

        expect(screen.getByText(/2031 Public Library/)).toBeInTheDocument();
    });

    it("should link to the developer in a new tab", () => {
        render(<Footer />);

        const link = screen.getByRole("link", { name: "Sahadat Hosen Topu" });
        expect(link).toHaveAttribute("href", "https://github.com/sahadathosen-topu");
        expect(link).toHaveAttribute("target", "_blank");
    });
});
