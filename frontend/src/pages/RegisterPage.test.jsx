import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, expect, test, vi } from "vitest";

import RegisterPage from "./RegisterPage";

const { mockRegister } = vi.hoisted(() => ({
  mockRegister: vi.fn(),
}));

vi.mock("../hooks/useAuth", () => ({
  default: () => ({
    register: mockRegister,
  }),
}));

beforeEach(() => {
  mockRegister.mockReset();
  mockRegister.mockResolvedValue({});
});

test("renders registration fields with accessible labels and form attributes", () => {
  render(
    <MemoryRouter>
      <RegisterPage />
    </MemoryRouter>,
  );

  const nameInput = screen.getByLabelText(/^name$/i);
  const emailInput = screen.getByLabelText(/email/i);
  const passwordInput = screen.getByLabelText(/password/i);

  expect(nameInput).toHaveAttribute("name", "name");
  expect(nameInput).toHaveAttribute("autocomplete", "name");
  expect(nameInput).toBeRequired();

  expect(emailInput).toHaveAttribute("name", "email");
  expect(emailInput).toHaveAttribute("autocomplete", "email");
  expect(emailInput).toBeRequired();

  expect(passwordInput).toHaveAttribute("name", "password");
  expect(passwordInput).toHaveAttribute("autocomplete", "new-password");
  expect(passwordInput).toBeRequired();

  expect(
    screen.getByRole("button", { name: "Create account" }),
  ).toBeInTheDocument();
});

test("submits name, email, and password to register", async () => {
  const user = userEvent.setup();

  render(
    <MemoryRouter>
      <RegisterPage />
    </MemoryRouter>,
  );

  await user.type(screen.getByLabelText(/^name$/i), "Test User");
  await user.type(screen.getByLabelText(/email/i), "test@example.com");
  await user.type(screen.getByLabelText(/password/i), "password123");

  await user.click(screen.getByRole("button", { name: "Create account" }));

  expect(mockRegister).toHaveBeenCalledWith({
    name: "Test User",
    email: "test@example.com",
    password: "password123",
  });
});

test("shows an accessible error message when registration fails", async () => {
  mockRegister.mockRejectedValueOnce(new Error("Email already registered"));

  const user = userEvent.setup();

  render(
    <MemoryRouter>
      <RegisterPage />
    </MemoryRouter>,
  );

  await user.type(screen.getByLabelText(/^name$/i), "Test User");
  await user.type(screen.getByLabelText(/email/i), "test@example.com");
  await user.type(screen.getByLabelText(/password/i), "password123");

  await user.click(screen.getByRole("button", { name: "Create account" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Email already registered",
  );
});

test("navigates to login after successful registration", async () => {
  const user = userEvent.setup();

  render(
    <MemoryRouter initialEntries={["/register"]}>
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<h1>Login Test Page</h1>} />
      </Routes>
    </MemoryRouter>,
  );

  await user.type(screen.getByLabelText(/^name$/i), "Test User");
  await user.type(screen.getByLabelText(/email/i), "test@example.com");
  await user.type(screen.getByLabelText(/password/i), "password123");

  await user.click(screen.getByRole("button", { name: "Create account" }));

  expect(await screen.findByText("Login Test Page")).toBeInTheDocument();
});

test("exposes a loading status and restores the form after registration fails", async () => {
  let rejectRegister;

  mockRegister.mockImplementationOnce(
    () =>
      new Promise((_, reject) => {
        rejectRegister = reject;
      }),
  );

  const user = userEvent.setup();

  render(
    <MemoryRouter>
      <RegisterPage />
    </MemoryRouter>,
  );

  const status = screen.getByRole("status");
  const createAccountButton = screen.getByRole("button", {
    name: "Create account",
  });

  expect(status).toBeEmptyDOMElement();

  await user.type(screen.getByLabelText(/^name$/i), "Test User");
  await user.type(screen.getByLabelText(/email/i), "test@example.com");
  await user.type(screen.getByLabelText(/password/i), "password123");

  await user.click(createAccountButton);

  expect(createAccountButton).toBeDisabled();
  expect(createAccountButton).toHaveTextContent("Creating account...");
  expect(status).toHaveTextContent("Creating account. Please wait.");

  await act(async () => {
    rejectRegister(new Error("Email already registered"));
  });

  expect(screen.getByRole("alert")).toHaveTextContent(
    "Email already registered",
  );
  expect(createAccountButton).toBeEnabled();
  expect(createAccountButton).toHaveTextContent("Create account");
  expect(status).toBeEmptyDOMElement();
});
