import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Login } from "../pages/Login";
import { tokenStore } from "../stores/tokenStore";

jest.useFakeTimers();

test("shows validation errors and logs in", async () => {
  render(<Login />);
  const emailInput = screen.getByLabelText(/Email/i);
  const passwordInput = screen.getByLabelText(/Password/i);
  const btn = screen.getByRole("button", { name: /sign-in/i });

  fireEvent.click(btn);
  expect(await screen.findByText(/Email is required/i)).toBeInTheDocument();
  expect(await screen.findByText(/Password is required/i)).toBeInTheDocument();

  fireEvent.change(emailInput, { target: { value: "bademail" } });
  fireEvent.change(passwordInput, { target: { value: "123" } });
  fireEvent.click(btn);
  expect(await screen.findByText(/Invalid email/i)).toBeInTheDocument();
  expect(
    await screen.findByText(/Password must be at least 6 chars/i)
  ).toBeInTheDocument();

  fireEvent.change(emailInput, { target: { value: "a@b.com" } });
  fireEvent.change(passwordInput, { target: { value: "123456" } });
  fireEvent.click(btn);

  jest.runAllTimers();

  await waitFor(() => {
    expect(tokenStore.token).toBe("dummy-token-123");
  });
});
