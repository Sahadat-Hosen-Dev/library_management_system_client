import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useReviews } from "../hooks/useReviewQueries";
import { ReviewManagement } from "../ReviewManagement";

vi.mock("../hooks/useReviewQueries", () => ({ useReviews: vi.fn() }));
vi.mock("../components/ReviewLists", () => ({
    default: ({ reviews, isLoading, error }) => (
        <p>list {reviews.length} loading {String(isLoading)} error {String(Boolean(error))}</p>
    ),
}));
vi.mock("../components/ReviewCreateFrom", () => ({ default: ({ id }) => <p>create for {id}</p> }));
vi.mock("../../../components/shared/LoadingUi", () => ({ default: () => <p>Loading</p> }));
vi.mock("../../../components/ui/TextField", () => ({ default: ({ children }) => <h2>{children}</h2> }));
vi.mock("../../../components/shared/PaginationControlled", () => ({
    default: ({ page, count, handleChange }) => (
        <button onClick={() => handleChange(null, "2")}>page {page} of {count}</button>
    ),
}));

const success = (totalPage) => ({
    isPending: false,
    isError: false,
    data: { data: [{ _id: "r1" }], pagination: { page: "1", limit: "10", totalPage } },
});

describe("ReviewManagement", () => {
    beforeEach(() => vi.clearAllMocks());

    it("should show loading without a book id", () => {
        useReviews.mockReturnValue({ isPending: true });
        render(<ReviewManagement />);

        expect(screen.getByText("Loading")).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Reviews" })).not.toBeInTheDocument();
    });

    it("should request the first page and pass the reviews on", () => {
        useReviews.mockReturnValue(success(1));
        render(<ReviewManagement id="b1" />);

        expect(useReviews).toHaveBeenLastCalledWith("b1", { page: 1, limit: 10 });
        expect(screen.getByText("create for b1")).toBeInTheDocument();
        expect(screen.getByText("list 1 loading false error false")).toBeInTheDocument();
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("should tell the list when reviews are loading", () => {
        useReviews.mockReturnValue({ isPending: true });
        render(<ReviewManagement id="b1" />);

        expect(screen.getByText(/list 0 loading true/)).toBeInTheDocument();
    });

    const failure = (status, data) => ({
        isPending: false,
        isError: true,
        error: { response: { status } },
        data,
    });

    it("should show how many reviews there are", () => {
        const result = success(1);
        result.data.pagination.totalItems = 1;
        useReviews.mockReturnValue(result);
        render(<ReviewManagement id="b1" />);

        expect(screen.getByText("1 review")).toBeInTheDocument();
    });

    it("should treat 404 as no reviews, even with earlier data", () => {
        useReviews.mockReturnValue(failure(404, success(1).data));
        render(<ReviewManagement id="b1" />);

        expect(screen.getByText("list 0 loading false error false")).toBeInTheDocument();
    });

    it("should report any other failure", () => {
        useReviews.mockReturnValue(failure(500));
        render(<ReviewManagement id="b1" />);

        expect(screen.getByText("list 0 loading false error true")).toBeInTheDocument();
    });

    it("should step back from a page that has no reviews left", () => {
        useReviews.mockImplementation((id, { page }) => (page === 2 ? failure(404) : success(3)));
        render(<ReviewManagement id="b1" />);

        fireEvent.click(screen.getByRole("button", { name: "page 1 of 3" }));

        expect(useReviews).toHaveBeenLastCalledWith("b1", { page: 1, limit: 10 });
    });

    it("should request the chosen page", () => {
        useReviews.mockReturnValue(success(3));
        render(<ReviewManagement id="b1" />);

        fireEvent.click(screen.getByRole("button", { name: "page 1 of 3" }));

        expect(useReviews).toHaveBeenLastCalledWith("b1", { page: 2, limit: 10 });
    });
});
