import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen } from "@testing-library/react";
import Reveal from "../Reveal";
import { prefersReducedMotion } from "../scrollBehavior";

vi.mock("../scrollBehavior", () => ({ prefersReducedMotion: vi.fn() }));

let report;
const observe = vi.fn();
const disconnect = vi.fn();
const box = () => screen.getByText("content").parentElement;
const renderReveal = () => render(<Reveal><p>content</p></Reveal>);

describe("Reveal", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        vi.stubGlobal("IntersectionObserver", class {
            constructor(callback) { report = callback; }
            observe = observe;
            disconnect = disconnect;
        });
    });
    afterEach(() => vi.unstubAllGlobals());

    it("should stay hidden until scrolled to", () => {
        renderReveal();
        expect(observe).toHaveBeenCalledWith(box());
        expect(box()).toHaveStyle({ opacity: "0" });

        act(() => report([{ isIntersecting: false }]));
        expect(box()).toHaveStyle({ opacity: "0" });

        act(() => report([{ isIntersecting: true }]));
        expect(box()).toHaveStyle({ opacity: "1" });
        expect(disconnect).toHaveBeenCalled();
    });

    it("should show at once for reduced motion", () => {
        prefersReducedMotion.mockReturnValue(true);
        renderReveal();

        expect(box()).toHaveStyle({ opacity: "1" });
        expect(observe).not.toHaveBeenCalled();
    });

    it("should show at once without IntersectionObserver", () => {
        vi.stubGlobal("IntersectionObserver", undefined);
        renderReveal();

        expect(box()).toHaveStyle({ opacity: "1" });
    });
});
