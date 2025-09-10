import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { Dashboard } from "../pages/Dashboard";
import { tokenStore } from "../stores/tokenStore";
import { MemoryRouter } from "react-router-dom";

beforeEach(() => {
  tokenStore.setToken("dummy-token-123");
});

test("renders Dashboard", () => {
  render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>
  );

  const startButton = screen.getByRole("button", { name: /start game/i });
  expect(startButton).toBeInTheDocument();
});
