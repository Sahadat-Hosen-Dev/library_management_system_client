import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useDebouncedValue } from "../useDebouncedValue";

describe("useDebouncedValue", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it("should change only after the value stops changing", () => {
        const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 400), {
            initialProps: { value: "a" },
        });
        expect(result.current).toBe("a");

        rerender({ value: "ab" });
        act(() => vi.advanceTimersByTime(300));
        rerender({ value: "abc" });
        act(() => vi.advanceTimersByTime(300));
        expect(result.current).toBe("a");

        act(() => vi.advanceTimersByTime(100));
        expect(result.current).toBe("abc");
    });
});
