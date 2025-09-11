import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import StartGame from "../pages/StartGame";
import { MemoryRouter } from "react-router-dom";
import { act } from "@testing-library/react";

jest.mock("../stores/employeeStore", () => ({
  employeeStore: {
    employees: [
      { id: "1", name: "Alice", email: "alice@example.com" },
      { id: "2", name: "Bob", email: "bob@example.com" },
    ],
  },
}));

jest.mock("../stores/tokenStore", () => ({
  tokenStore: { clear: jest.fn() },
}));

jest.mock("../stores/themeStore", () => ({
  themeStore: { toggleTheme: jest.fn() },
}));

const mockedNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockedNavigate,
}));

describe("StartGame Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders the component correctly", () => {
    render(
      <MemoryRouter>
        <StartGame />
      </MemoryRouter>
    );

    const heading = screen.getByRole("heading", { name: /Secret Santa/i });
    expect(heading).toBeInTheDocument();

    const shuffleButton = screen.getByText(/Shuffle/i);
    expect(shuffleButton).toBeInTheDocument();
  });

  test("disables shuffle button if previous year assignments are missing and not first year", () => {
    render(
      <MemoryRouter>
        <StartGame />
      </MemoryRouter>
    );

    const shuffleButton = screen.getByText(/Shuffle/i) as HTMLButtonElement;
    expect(shuffleButton).toBeDisabled();
  });

  test("enables shuffle button if first year is checked", () => {
    render(
      <MemoryRouter>
        <StartGame />
      </MemoryRouter>
    );

    const checkbox = screen.getByLabelText(/This is the first year/i);
    fireEvent.click(checkbox);

    const shuffleButton = screen.getByText(/Shuffle/i) as HTMLButtonElement;
    expect(shuffleButton).toBeEnabled();
  });

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test("shows results after shuffling", async () => {
    render(
      <MemoryRouter>
        <StartGame />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByLabelText(/This is the first year/i));
    fireEvent.click(screen.getByText(/Shuffle/i));

    act(() => {
      jest.advanceTimersByTime(5000);
    });

    await waitFor(() =>
      expect(screen.getByText(/Secret Santa Results/i)).toBeInTheDocument()
    );
  });

  test("export CSV button appears after shuffling", async () => {
    render(
      <MemoryRouter>
        <StartGame />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByLabelText(/This is the first year/i));
    fireEvent.click(screen.getByText(/Shuffle/i));

    await waitFor(
      () => expect(screen.getByText(/Export as CSV/i)).toBeInTheDocument(),
      { timeout: 6000 }
    );
  });
});
