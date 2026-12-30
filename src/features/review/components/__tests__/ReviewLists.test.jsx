import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ReviewLists from "../ReviewLists";

vi.mock("../ReviewListItem", () => ({
    default: ({ review, index, page, limit }) => (
        <p>{review.content} index {index} page {page} limit {limit}</p>
    ),
}));
vi.mock("../../../../components/shared/ShowError", () => ({ default: ({ message }) => <p role="alert">{message}</p> }));
vi.mock("../../../../components/shared/NoData", () => ({ default: () => <p>No data</p> }));
vi.mock("../../../../components/shared/LoadingUi", () => ({ default: () => <p>Loading</p> }));

describe("ReviewLists", () => {
    it("should show loading", () => {
        render(<ReviewLists reviews={[]} isLoading />);

        expect(screen.getByText("Loading")).toBeInTheDocument();
        expect(screen.queryByText("No data")).not.toBeInTheDocument();
    });

    it("should show an error instead of the empty state", () => {
        render(<ReviewLists reviews={[]} error />);

        expect(screen.getByRole("alert")).toHaveTextContent("Could not load reviews");
        expect(screen.queryByText("No data")).not.toBeInTheDocument();
    });

    it("should show the empty state", () => {
        render(<ReviewLists reviews={[]} />);

        expect(screen.getByText("No data")).toBeInTheDocument();
    });

    it("should render an item for each review", () => {
        const reviews = [{ _id: "r1", content: "Good" }, { _id: "r2", content: "Fine" }];
        render(<ReviewLists reviews={reviews} page={2} limit={10} />);

        expect(screen.getByText("Good index 0 page 2 limit 10")).toBeInTheDocument();
        expect(screen.getByText("Fine index 1 page 2 limit 10")).toBeInTheDocument();
    });
});
