import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import PageHeader from "../PageHeader";

describe("PageHeader", () => {
    it("should show the title, subtitle and actions", () => {
        render(<PageHeader title="Books" subtitle="All of them"><button>Add</button></PageHeader>);

        expect(screen.getByRole("heading", { level: 1, name: "Books" })).toBeInTheDocument();
        expect(screen.getByText("All of them")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
    });
});
