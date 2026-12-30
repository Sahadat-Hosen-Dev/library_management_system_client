import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Gallery from "../Gallery";

vi.mock("../photos", () => ({
    photos: [
        { src: "1.webp", alt: "one" },
        { src: "2.webp", alt: "two" },
    ],
}));

const click = (name) => fireEvent.click(screen.getByRole("button", { name }));
const viewer = () => screen.getByRole("dialog", { name: "Photo viewer" });
const shown = () => viewer().querySelector("img").getAttribute("alt");

describe("Gallery", () => {
    it("should show every photo, with no viewer open", () => {
        render(<Gallery />);

        expect(screen.getAllByRole("img").map((img) => img.getAttribute("alt"))).toEqual(["one", "two"]);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("should open the chosen photo and move through them with buttons and keys", () => {
        render(<Gallery />);

        click("Open photo 2");
        expect(shown()).toBe("two");
        click("Next photo");
        expect(shown()).toBe("one");
        click("Previous photo");
        expect(shown()).toBe("two");
        fireEvent.keyDown(viewer(), { key: "ArrowRight" });
        expect(shown()).toBe("one");
        fireEvent.keyDown(viewer(), { key: "ArrowLeft" });
        expect(shown()).toBe("two");
    });

    it("should close the viewer", async () => {
        render(<Gallery />);
        click("Open photo 1");

        click("Close");

        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    });
});
