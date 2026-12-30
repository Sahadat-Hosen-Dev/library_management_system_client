import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ErrorBoundary from "../ErrorBoundary";

vi.mock("../ShowError", () => ({
  default: () => <div role="alert">error</div>,
}));

const Broken = () => {
  throw new Error("boom");
};

describe("ErrorBoundary", () => {
  it("should render its children", () => {
    render(
      <ErrorBoundary>
        <p>content</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText("content")).toBeInTheDocument();
  });

  it("should show an error and a way home when a child throws", () => {
    // React logs the caught error
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go to home" })).toHaveAttribute(
      "href",
      "/",
    );
    log.mockRestore();
  });
});
