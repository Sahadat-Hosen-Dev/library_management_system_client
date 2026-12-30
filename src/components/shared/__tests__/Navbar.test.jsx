import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { toast } from "react-toastify";
import { useAuthContext } from "../../../features/auth/hooks/useAuthContext";
import { Navbar } from "../Navbar";

// both are named exports, so the mocks return named keys
vi.mock("../../../features/auth/hooks/useAuthContext", () => ({
  useAuthContext: vi.fn(),
}));

vi.mock("react-toastify", () => ({
  toast: { success: vi.fn() },
}));

const renderNavbar = ({ access_token = null, route = "/start" } = {}) => {
  const user = userEvent.setup();
  const logout = vi.fn();
  useAuthContext.mockReturnValue({ access_token, logout });

  render(
    <MemoryRouter initialEntries={[route]}>
      <Navbar />
      <Routes>
        <Route path="/" element={<p>Home page</p>} />
        <Route path="/bookIssues" element={<p>Book issues page</p>} />
        <Route path="*" element={<p>Start page</p>} />
      </Routes>
    </MemoryRouter>,
  );

  return { user, logout };
};

const link = (name) => screen.getByRole("link", { name });
const queryLink = (name) => screen.queryByRole("link", { name });

// jsdom is desktop sized, so the mobile markup is styled display: none.
// { hidden: true } lets the queries reach it.
const hidden = true;

// the menu stays mounted, and its root is visibility: hidden while closed
const menuRoot = () => document.getElementById("menu-appbar");

const openMobileMenu = async (user) => {
  await user.click(screen.getByRole("button", { name: "menu", hidden }));
  expect(menuRoot()).not.toHaveStyle({ visibility: "hidden" });
  return screen.getByRole("menu", { hidden });
};

const expectMenuToClose = () =>
  waitFor(() => expect(menuRoot()).toHaveStyle({ visibility: "hidden" }));

describe("Navbar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("logged out", () => {
    it("shows the Home, Book Issues, Register and Login links", () => {
      renderNavbar();

      expect(link("Home")).toHaveAttribute("href", "/");
      expect(link("Book Issues")).toHaveAttribute("href", "/bookIssues");
      expect(link("Register")).toHaveAttribute("href", "/register");
      expect(link("Login")).toHaveAttribute("href", "/login");
      expect(
        screen.queryByRole("button", { name: "Logout" }),
      ).not.toBeInTheDocument();
    });

    it("links the logo to home and the account icon to the profile", () => {
      renderNavbar();

      // desktop and mobile each have their own logo
      screen.getAllByRole("link", { name: "logo" }).forEach((logoLink) => {
        expect(logoLink).toHaveAttribute("href", "/");
      });
      // the account link has no accessible name, so find it by its target
      const profileLink = screen
        .getAllByRole("link")
        .find((element) => element.getAttribute("href") === "/profile");
      expect(profileLink).toBeInTheDocument();
    });
  });

  describe("logged in", () => {
    it("shows Logout instead of Register and Login", () => {
      renderNavbar({ access_token: "token" });

      expect(link("Home")).toBeInTheDocument();
      expect(link("Book Issues")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Logout" }),
      ).toBeInTheDocument();
      expect(queryLink("Register")).not.toBeInTheDocument();
      expect(queryLink("Login")).not.toBeInTheDocument();
    });
  });

  describe("navigation", () => {
    it("goes to the Book Issues page", async () => {
      const { user } = renderNavbar();

      await user.click(link("Book Issues"));

      expect(screen.getByText("Book issues page")).toBeInTheDocument();
    });
  });

  describe("logout", () => {
    it("logs out, shows a success toast and goes home", async () => {
      const { user, logout } = renderNavbar({ access_token: "token" });

      await user.click(screen.getByRole("button", { name: "Logout" }));

      expect(logout).toHaveBeenCalledTimes(1);
      expect(toast.success).toHaveBeenCalledWith("Logout Successfully");
      expect(await screen.findByText("Home page")).toBeInTheDocument();
    });
  });

  describe("mobile menu", () => {
    it("opens with the logged out items", async () => {
      const { user } = renderNavbar();

      const menu = await openMobileMenu(user);

      ["Home", "Book Issues", "Register", "Login"].forEach((name) => {
        expect(
          within(menu).getByRole("menuitem", { name, hidden }),
        ).toBeInTheDocument();
      });
      expect(
        within(menu).queryByRole("menuitem", { name: "Logout", hidden }),
      ).not.toBeInTheDocument();
    });

    it("navigates and closes when an item is chosen", async () => {
      const { user } = renderNavbar();
      const menu = await openMobileMenu(user);

      await user.click(
        within(menu).getByRole("menuitem", { name: "Book Issues", hidden }),
      );

      expect(screen.getByText("Book issues page")).toBeInTheDocument();
      await expectMenuToClose();
    });

    it("logs out from inside the menu", async () => {
      const { user, logout } = renderNavbar({ access_token: "token" });
      const menu = await openMobileMenu(user);

      await user.click(
        within(menu).getByRole("menuitem", { name: "Logout", hidden }),
      );

      expect(logout).toHaveBeenCalledTimes(1);
      expect(await screen.findByText("Home page")).toBeInTheDocument();
      await expectMenuToClose();
    });
  });
});
