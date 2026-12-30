import { useState } from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PaginationControlled from "../PaginationControlled";

const button = (name) => screen.getByRole("button", { name });

const renderPagination = (props, options) => {
    const user = userEvent.setup(options);
    const handleChange = vi.fn();
    const { container } = render(<PaginationControlled handleChange={handleChange} {...props} />);
    return { user, handleChange, container };
};

// behaves like the screens that use it: the parent owns the page number
const ControlledPagination = () => {
    const [page, setPage] = useState(1);
    return <PaginationControlled page={page} count={5} handleChange={(event, value) => setPage(value)} />;
};

describe("PaginationControlled", () => {
    describe("initial render", () => {
        it("starts on page 1 of 10 by default", () => {
            renderPagination();

            expect(screen.getByText("Page: 1")).toBeInTheDocument();
            expect(button("page 1")).toHaveAttribute("aria-current", "page");
            expect(button("Go to page 10")).toBeInTheDocument();
        });

        it("uses the given page and count", () => {
            renderPagination({ page: 2, count: 3 });

            expect(screen.getByText("Page: 2")).toBeInTheDocument();
            expect(button("page 2")).toHaveAttribute("aria-current", "page");
            expect(button("Go to page 3")).toBeInTheDocument();
            expect(screen.queryByRole("button", { name: "Go to page 4" })).not.toBeInTheDocument();
        });
    });

    describe("edge cases", () => {
        it("disables previous on the first page", () => {
            renderPagination({ page: 1, count: 3 });

            expect(button("Go to previous page")).toBeDisabled();
            expect(button("Go to next page")).toBeEnabled();
        });

        it("disables next on the last page", () => {
            renderPagination({ page: 3, count: 3 });

            expect(button("Go to next page")).toBeDisabled();
            expect(button("Go to previous page")).toBeEnabled();
        });

        it("disables both arrows when there is only one page", () => {
            renderPagination({ count: 1 });

            expect(button("Go to previous page")).toBeDisabled();
            expect(button("Go to next page")).toBeDisabled();
        });
    });

    describe("user interaction", () => {
        it("sends the clicked page number to handleChange", async () => {
            const { user, handleChange } = renderPagination({ count: 5 });

            await user.click(button("Go to page 3"));

            expect(handleChange).toHaveBeenCalledTimes(1);
            expect(handleChange).toHaveBeenCalledWith(expect.anything(), 3);
        });

        it.each([
            ["Go to next page", 4],
            ["Go to previous page", 2],
        ])("%s from page 3 sends %i", async (name, expected) => {
            const { user, handleChange } = renderPagination({ page: 3, count: 5 });

            await user.click(button(name));

            expect(handleChange).toHaveBeenCalledWith(expect.anything(), expected);
        });

        it("does not call handleChange from a disabled arrow", async () => {
            // disabled MUI buttons have pointer-events: none
            const { user, handleChange } = renderPagination({ page: 1 }, { pointerEventsCheck: 0 });

            await user.click(button("Go to previous page"));

            expect(handleChange).not.toHaveBeenCalled();
        });
    });

    describe("controlled by the parent", () => {
        it("shows the new page after the parent updates it", async () => {
            const user = userEvent.setup();
            render(<ControlledPagination />);

            await user.click(button("Go to page 3"));

            expect(screen.getByText("Page: 3")).toBeInTheDocument();
            expect(button("page 3")).toHaveAttribute("aria-current", "page");
        });

        it("stays on the same page if the parent does not update it", async () => {
            const { user } = renderPagination({ page: 1, count: 5 });

            await user.click(button("Go to page 3"));

            expect(screen.getByText("Page: 1")).toBeInTheDocument();
            expect(button("page 1")).toHaveAttribute("aria-current", "page");
        });
    });

    describe("layout", () => {
        it("aligns to the end by default", () => {
            const { container } = renderPagination();

            expect(container.firstChild).toHaveStyle({ justifyContent: "flex-end" });
        });

        it("follows the sx prop", () => {
            const { container } = renderPagination({ sx: { justifyContent: "center" } });

            expect(container.firstChild).toHaveStyle({ justifyContent: "center" });
        });
    });
});
