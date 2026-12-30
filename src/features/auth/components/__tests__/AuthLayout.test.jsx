import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import AuthLayout from "../AuthLayout";

describe("AuthLayout", () => {
    it("should show the welcome text beside the content", () => {
        render(<AuthLayout heading="Hello" text="Come in"><p>form</p></AuthLayout>);

        expect(screen.getByText("Hello")).toBeInTheDocument();
        expect(screen.getByText("Come in")).toBeInTheDocument();
        expect(screen.getByText("form")).toBeInTheDocument();
    });
});
