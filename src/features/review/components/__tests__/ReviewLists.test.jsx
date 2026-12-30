import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ReviewLists from "../ReviewLists";

vi.mock("../ReviewListItem", () => ({ default: ({ review }) => <p>{review.content}</p> }));
vi.mock("../../../../components/shared/ShowError", () => ({ default: ({ message }) => <p role="alert">{message}</p> }));
vi.mock("../../../../components/shared/NoData", () => ({ default: ({ message }) => <p>{message}</p> }));
vi.mock("../../../../components/shared/LoadingUi", () => ({ default: () => <p>Loading</p> }));

describe("ReviewLists", () => {
    it("should show loading", () => {
        render(<ReviewLists reviews={[]} isLoading />);

        expect(screen.getByText("Loading")).toBeInTheDocument();
    });

    it("should show an error instead of the empty state", () => {
        render(<ReviewLists reviews={[]} error />);

        expect(screen.getByRole("alert")).toHaveTextContent("Could not load reviews");
        expect(screen.queryByText(/No reviews yet/)).not.toBeInTheDocument();
    });

    it("should invite the first review", () => {
        render(<ReviewLists reviews={[]} />);

        expect(screen.getByText("No reviews yet. Be the first!")).toBeInTheDocument();
    });

    it("should render an item for each review", () => {
        render(<ReviewLists reviews={[{ _id: "r1", content: "Good" }, { _id: "r2", content: "Fine" }]} />);

        expect(screen.getByText("Good")).toBeInTheDocument();
        expect(screen.getByText("Fine")).toBeInTheDocument();
    });
});
