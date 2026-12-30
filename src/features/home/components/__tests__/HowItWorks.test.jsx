import { describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import HowItWorks from "../HowItWorks";

const button = (name) => screen.getByRole("button", { name });

describe("HowItWorks", () => {
    it("should start on the first step with Back disabled", () => {
        render(<HowItWorks />);

        expect(screen.getByText(/open Details/)).toBeInTheDocument();
        expect(button("Back")).toBeDisabled();
    });

    it("should move with Next and Back and stop at the last step", () => {
        render(<HowItWorks />);

        fireEvent.click(button("Next"));
        expect(screen.getByText(/then Confirm/)).toBeInTheDocument();

        fireEvent.click(button("Next"));
        expect(screen.getByText(/within 30 days/)).toBeInTheDocument();
        expect(button("Next")).toBeDisabled();

        fireEvent.click(button("Back"));
        expect(screen.getByText(/then Confirm/)).toBeInTheDocument();
    });

    it("should open a step when its name is clicked", () => {
        render(<HowItWorks />);

        fireEvent.click(button(/Read and return/));

        expect(screen.getByText(/within 30 days/)).toBeInTheDocument();
    });
});
