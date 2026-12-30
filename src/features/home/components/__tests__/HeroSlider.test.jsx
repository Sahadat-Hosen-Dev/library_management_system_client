import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import HeroSlider, { SLIDE_TIME } from "../HeroSlider";
import { prefersReducedMotion } from "../scrollBehavior";

vi.mock("../scrollBehavior", () => ({ prefersReducedMotion: vi.fn() }));
vi.mock("../photos", () => ({
    photos: [
        { src: "1.webp", alt: "one" },
        { src: "2.webp", alt: "two" },
        { src: "3.webp", alt: "three" },
    ],
}));

const click = (name) => fireEvent.click(screen.getByRole("button", { name }));
const wait = () => act(() => vi.advanceTimersByTime(SLIDE_TIME));
// the photo that is not hidden from screen readers
const shown = () => screen.getByRole("img").getAttribute("alt");

describe("HeroSlider", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        vi.useFakeTimers();
    });
    afterEach(() => vi.useRealTimers());

    it("should show its content over the first photo, and load the rest afterwards", () => {
        const { container } = render(<HeroSlider><h1>Hello</h1></HeroSlider>);
        expect(screen.getByRole("heading", { name: "Hello" })).toBeInTheDocument();
        expect(container.querySelectorAll("img")).toHaveLength(1);

        fireEvent.load(screen.getByRole("img", { name: "one" }));

        expect(container.querySelectorAll("img")).toHaveLength(3);
        expect(shown()).toBe("one");
    });

    it("should move on by itself and start again after the last", () => {
        render(<HeroSlider />);

        wait();
        expect(shown()).toBe("two");
        wait();
        wait();
        expect(shown()).toBe("one");
    });

    it("should change with the arrows and dots", () => {
        render(<HeroSlider />);

        click("Previous photo");
        expect(shown()).toBe("three");
        click("Next photo");
        expect(shown()).toBe("one");
        click("Show photo 2");
        expect(shown()).toBe("two");
        expect(screen.getByRole("button", { name: "Show photo 2" })).toHaveAttribute("aria-current", "true");
    });

    it("should stop while paused and go on when played", () => {
        render(<HeroSlider />);

        click("Pause slideshow");
        wait();
        expect(shown()).toBe("one");

        click("Play slideshow");
        wait();
        expect(shown()).toBe("two");
    });

    it("should wait while the pointer is over the content", () => {
        render(<HeroSlider><p>content</p></HeroSlider>);

        fireEvent.mouseEnter(screen.getByText("content").parentElement);
        wait();
        expect(shown()).toBe("one");

        fireEvent.mouseLeave(screen.getByText("content").parentElement);
        wait();
        expect(shown()).toBe("two");
    });

    it("should stay still, with no pause button, for reduced motion", () => {
        prefersReducedMotion.mockReturnValue(true);
        render(<HeroSlider />);

        wait();

        expect(shown()).toBe("one");
        expect(screen.queryByRole("button", { name: /slideshow/ })).not.toBeInTheDocument();
    });
});
