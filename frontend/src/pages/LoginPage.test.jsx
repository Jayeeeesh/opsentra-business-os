import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, expect, test, vi } from "vitest";

import LoginPage from "./LoginPage";

const { mockLogin } = vi.hoisted(() => ({
  mockLogin: vi.fn(),
}));

vi.mock("../hooks/useAuth", () => ({
  default: () => ({
    login: mockLogin,
  }),
}));

beforeEach(() => {
  mockLogin.mockReset();
  mockLogin.mockResolvedValue({});
});

test("renders login fields with accessible labels and form attributes", () => {
  render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>,
  );

  const emailInput = screen.getByLabelText(/email/i);
  const passwordInput = screen.getByLabelText(/password/i);

  expect(emailInput).toHaveAttribute("name", "email");
  expect(emailInput).toHaveAttribute("autocomplete", "username");
  expect(emailInput).toBeRequired();

  expect(passwordInput).toHaveAttribute("name", "password");
  expect(passwordInput).toHaveAttribute("autocomplete", "current-password");
  expect(passwordInput).toBeRequired();

  expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
});

test("submits email and password to login", async () => {
  const user = userEvent.setup();

  render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>,
  );

  await user.type(screen.getByLabelText(/email/i), "test@example.com");

  await user.type(screen.getByLabelText(/password/i), "password123");

  await user.click(screen.getByRole("button", { name: /sign in/i }));

  expect(mockLogin).toHaveBeenCalledWith({
    email: "test@example.com",
    password: "password123",
  });
});

test("shows an error when login fails", async () => {
  mockLogin.mockRejectedValueOnce(new Error("Invalid email or password"));

  const user = userEvent.setup();

  render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>,
  );

  await user.type(screen.getByLabelText(/email/i), "test@example.com");

  await user.type(screen.getByLabelText(/password/i), "wrongpassword");

  await user.click(screen.getByRole("button", { name: /sign in/i }));

  expect(
    await screen.findByText("Invalid email or password"),
  ).toBeInTheDocument();
});

test("navigates to dashboard after successful login", async () => {
  const user = userEvent.setup();

  render(
    <MemoryRouter initialEntries={["/login"]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<h1>Dashboard Test Page</h1>} />
      </Routes>
    </MemoryRouter>,
  );

  await user.type(screen.getByLabelText(/email/i), "test@example.com");
  await user.type(screen.getByLabelText(/password/i), "password123");

  await user.click(screen.getByRole("button", { name: /sign in/i }));

  expect(await screen.findByText("Dashboard Test Page")).toBeInTheDocument();
});

test("exposes a loading status and restores the form after login fails", async () => {
  let rejectLogin;

  mockLogin.mockImplementationOnce(
    () =>
      new Promise((_, reject) => {
        rejectLogin = reject;
      }),
  );

  const user = userEvent.setup();

  render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>,
  );

  const status = screen.getByRole("status");
  const signInButton = screen.getByRole("button", {
    name: "Sign in",
  });

  expect(status).toBeEmptyDOMElement();

  await user.type(screen.getByLabelText(/email/i), "test@example.com");
  await user.type(screen.getByLabelText(/password/i), "wrongpassword");
  await user.click(signInButton);

  expect(signInButton).toBeDisabled();
  expect(signInButton).toHaveTextContent("Signing in...");
  expect(status).toHaveTextContent("Signing in. Please wait.");

  await act(async () => {
    rejectLogin(new Error("Invalid email or password"));
  });

  expect(screen.getByRole("alert")).toHaveTextContent(
    "Invalid email or password",
  );
  expect(signInButton).toBeEnabled();
  expect(signInButton).toHaveTextContent("Sign in");
  expect(status).toBeEmptyDOMElement();
});
