import { describe, it, expect, vi, afterEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import Footer from "../Footer";

vi.mock("../scrollBehavior", () => ({ scrollBehavior: () => "smooth" }));

describe("Footer", () => {
    afterEach(() => vi.useRealTimers());

    it("should show the current year", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2031, 5, 1));

        render(<Footer />);

        expect(screen.getByText(/2031 Public Library/)).toBeInTheDocument();
    });

    it("should scroll back to the top", () => {
        const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
        render(<Footer />);

        fireEvent.click(screen.getByRole("button", { name: "Back to top" }));

        expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
        scrollTo.mockRestore();
    });

    it("should link to the developer in a new tab", () => {
        render(<Footer />);

        const link = screen.getByRole("link", { name: "Sahadat Hosen Topu" });
        expect(link).toHaveAttribute("href", "https://github.com/sahadathosen-topu");
        expect(link).toHaveAttribute("target", "_blank");
    });
});
