import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useProfile } from "../hooks/useProfileQueries";
import { useUpdateProfile } from "../hooks/useProfileMutations";
import { ProfileManagement } from "../ProfileManagement";
import { toast } from "react-toastify";

vi.mock("../hooks/useProfileQueries", () => ({ useProfile: vi.fn() }));
vi.mock("../hooks/useProfileMutations", () => ({ useUpdateProfile: vi.fn() }));
vi.mock("../components/UpdateProfile", () => ({
    default: ({ handleClose }) => <button onClick={handleClose}>close edit form</button>,
}));
vi.mock("../../../components/shared/ModalUi", () => ({
    default: ({ open, children }) => (open ? <div role="dialog">{children}</div> : null),
}));
vi.mock("../../../components/shared/LoadingUi", () => ({ default: () => <p>Loading</p> }));
vi.mock("../../../components/shared/ShowError", () => ({ default: () => <p role="alert">Error</p> }));
vi.mock("../../../components/ui/UploadImageButton", () => ({
    default: ({ onChange, children }) => (
        <label>
            {children}
            <input type="file" onChange={onChange} />
        </label>
    ),
}));

vi.mock("react-toastify", () => ({ toast: { error: vi.fn() } }));

const uploadImage = vi.fn();
const image = new File(["x"], "me.png", { type: "image/png" });
const profile = {
    data: {
        username: "sam",
        email: "a@b.com",
        profile: { firstName: "Sam", city: "Dhaka", avator: "old.png" },
    },
};

const mockProfile = (value) =>
    useProfile.mockReturnValue({ data: profile, isPending: false, isError: false, ...value });
const row = (label) => screen.getByText(label).parentElement;
const chooseImage = () =>
    fireEvent.change(screen.getByLabelText("Choose Image"), { target: { files: [image] } });

describe("ProfileManagement", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        mockProfile();
        useUpdateProfile.mockReturnValue({ mutate: uploadImage, isPending: false });
        // jsdom has no createObjectURL
        vi.stubGlobal("URL", Object.assign(class extends URL {}, {
            createObjectURL: () => "blob:preview",
        }));
    });

    afterEach(() => vi.unstubAllGlobals());

    it("should show loading", () => {
        mockProfile({ data: undefined, isPending: true });
        render(<ProfileManagement />);

        expect(screen.getByText("Loading")).toBeInTheDocument();
    });

    it("should show an error when the request fails without data", () => {
        mockProfile({ data: undefined, isError: true });
        render(<ProfileManagement />);

        expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    it("should show the profile values and N/A for missing ones", () => {
        render(<ProfileManagement />);

        expect(row("Username")).toHaveTextContent("sam");
        expect(row("Email")).toHaveTextContent("a@b.com");
        expect(row("First Name")).toHaveTextContent("Sam");
        expect(row("City")).toHaveTextContent("Dhaka");
        expect(row("Last Name")).toHaveTextContent("N/A");
        expect(row("Phone")).toHaveTextContent("N/A");
        expect(screen.getByRole("img", { name: "sam" })).toHaveAttribute("src", "old.png");
    });

    it.each([
        ["2000-01-31T00:00:00.000Z", "31 January 2000"],
        ["unknown", "unknown"],
    ])("should show the date of birth %s as %s", (dateOfBirth, shown) => {
        mockProfile({ data: { data: { username: "sam", profile: { dateOfBirth } } } });
        render(<ProfileManagement />);

        expect(row("Date of Birth")).toHaveTextContent(shown);
    });

    it("should open and close the edit form", () => {
        render(<ProfileManagement />);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Edit Profile" }));
        expect(screen.getByRole("dialog")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "close edit form" }));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("should preview and upload the chosen image", async () => {
        render(<ProfileManagement />);

        chooseImage();
        expect(screen.getByRole("img", { name: "sam" })).toHaveAttribute("src", "blob:preview");

        fireEvent.click(screen.getByRole("button", { name: "Upload Image" }));
        await waitFor(() => expect(uploadImage).toHaveBeenCalledTimes(1));
        const [{ formData }] = uploadImage.mock.calls[0];
        expect(formData.get("avator").name).toBe("me.png");
    });

    it("should ask for an image before uploading", async () => {
        render(<ProfileManagement />);

        fireEvent.click(screen.getByRole("button", { name: "Upload Image" }));

        await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Choose an image first"));
        expect(uploadImage).not.toHaveBeenCalled();
    });

    it("should disable upload while uploading", () => {
        useUpdateProfile.mockReturnValue({ mutate: uploadImage, isPending: true });
        render(<ProfileManagement />);

        expect(screen.getByRole("button", { name: "Upload Image" })).toBeDisabled();
    });
});
