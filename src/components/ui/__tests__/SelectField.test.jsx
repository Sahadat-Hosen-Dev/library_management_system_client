import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import SelectField from "../SelectField";

const options = [
    { value: "all", label: "All" },
    { value: "admin", label: "Admin" },
];
const open = () => fireEvent.mouseDown(screen.getByRole("combobox"));

describe("SelectField", () => {
    it("should show the default filter", () => {
        render(<SelectField />);

        expect(screen.getByRole("combobox", { name: /filter/ })).toHaveTextContent("All");
    });

    it("should show the label, the selected option and every choice", () => {
        render(<SelectField label="Role" name="role" value="admin" options={options} />);

        expect(screen.getByRole("combobox", { name: /Role/ })).toHaveTextContent("Admin");
        open();
        expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["All", "Admin"]);
    });

    it("should report the chosen value and name", () => {
        const onChange = vi.fn((event) => [event.target.value, event.target.name]);
        render(<SelectField name="role" options={options} onChange={onChange} />);

        open();
        fireEvent.click(screen.getByRole("option", { name: "Admin" }));

        expect(onChange.mock.results[0].value).toEqual(["admin", "role"]);
    });
});
