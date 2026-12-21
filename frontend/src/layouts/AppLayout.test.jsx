import { act, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, afterEach, expect, test, vi } from "vitest";
import userEvent from "@testing-library/user-event";

import AppLayout from "./AppLayout";

const { mockUseAuth } = vi.hoisted(() => ({
  mockUseAuth: vi.fn(),
}));

vi.mock("../hooks/useAuth", () => ({
  default: mockUseAuth,
}));

beforeEach(() => {
  mockUseAuth.mockReset();

  mockUseAuth.mockReturnValue({
    user: {
      id: "123",
      name: "Jayesh",
    },
    logout: vi.fn(),
  });

  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test("renders mobile navigation in a collapsed state initially", () => {
  render(
    <MemoryRouter>
      <AppLayout />
    </MemoryRouter>,
  );

  const menuButton = screen.getByRole("button", {
    name: "Open navigation menu",
  });

  expect(menuButton).toHaveAttribute("aria-expanded", "false");
});

test("opens mobile navigation and focuses the close button", async () => {
  const user = userEvent.setup();

  render(
    <MemoryRouter>
      <AppLayout />
    </MemoryRouter>,
  );

  const menuButton = screen.getByRole("button", {
    name: "Open navigation menu",
  });

  await user.click(menuButton);

  const dialog = screen.getByRole("dialog", {
    name: "Navigation menu",
  });

  const closeButton = within(dialog).getByRole("button", {
    name: "Close navigation menu",
  });

  expect(menuButton).toHaveAttribute("aria-expanded", "true");
  expect(dialog).toHaveAttribute("aria-modal", "true");
  expect(closeButton).toHaveFocus();
});

test("closes mobile navigation with Escape and restores focus", async () => {
  const user = userEvent.setup();

  render(
    <MemoryRouter>
      <AppLayout />
    </MemoryRouter>,
  );

  const menuButton = screen.getByRole("button", {
    name: "Open navigation menu",
  });

  await user.click(menuButton);
  await user.keyboard("{Escape}");

  expect(menuButton).toHaveAttribute("aria-expanded", "false");
  expect(menuButton).toHaveFocus();
  expect(
    screen.queryByRole("dialog", { name: "Navigation menu" }),
  ).not.toBeInTheDocument();
});

test("keeps keyboard focus within the mobile navigation dialog", async () => {
  const user = userEvent.setup();

  render(
    <MemoryRouter>
      <AppLayout />
    </MemoryRouter>,
  );

  await user.click(
    screen.getByRole("button", {
      name: "Open navigation menu",
    }),
  );

  const dialog = screen.getByRole("dialog", {
    name: "Navigation menu",
  });

  const closeButton = within(dialog).getByRole("button", {
    name: "Close navigation menu",
  });

  const projectsLink = within(dialog).getByRole("link", {
    name: "Projects",
  });

  await user.tab();
  await user.tab();
  expect(projectsLink).toHaveFocus();

  await user.tab();
  expect(closeButton).toHaveFocus();

  await user.tab({ shift: true });
  expect(projectsLink).toHaveFocus();
});

test("marks background content as inert while mobile navigation is open", async () => {
  const user = userEvent.setup();

  render(
    <MemoryRouter>
      <AppLayout />
    </MemoryRouter>,
  );

  const menuButton = screen.getByRole("button", {
    name: "Open navigation menu",
  });

  const main = screen.getByRole("main");

  expect(main.closest("[inert]")).toBeNull();

  await user.click(menuButton);

  expect(main.closest("[inert]")).not.toBeNull();

  await user.keyboard("{Escape}");

  expect(main.closest("[inert]")).toBeNull();
});

test("resets mobile navigation state when switching to desktop", async () => {
  const user = userEvent.setup();

  const mediaQuery = new EventTarget();
  mediaQuery.matches = false;

  window.matchMedia.mockReturnValue(mediaQuery);

  render(
    <MemoryRouter>
      <AppLayout />
    </MemoryRouter>,
  );

  const menuButton = screen.getByRole("button", {
    name: "Open navigation menu",
  });

  await user.click(menuButton);

  expect(menuButton).toHaveAttribute("aria-expanded", "true");

  act(() => {
    mediaQuery.matches = true;

    mediaQuery.dispatchEvent(
      Object.assign(new Event("change"), { matches: true }),
    );
  });

  expect(menuButton).toHaveAttribute("aria-expanded", "false");
  expect(menuButton).not.toHaveFocus();
});
