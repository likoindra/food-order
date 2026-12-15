
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import LogoutButton from "./ButtonLogout";
import { clearCredentials } from "../../features/auth/authSlice";
import { logout } from "../../services/authService";

jest.mock("react-redux", () => ({
  useDispatch: jest.fn(),
}));

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: jest.fn(),
}));

jest.mock("../../services/authService", () => ({
  logout: jest.fn(),
}));

describe("LogoutButton", () => {
  let mockDispatch;
  let mockNavigate;

  beforeEach(() => {
    jest.clearAllMocks();

    mockDispatch = jest.fn();
    mockNavigate = jest.fn();

    useDispatch.mockReturnValue(mockDispatch);
    useNavigate.mockReturnValue(mockNavigate);
  });

  test("should render Logout button", () => {
    render(<LogoutButton />);

    expect(
      screen.getByRole("button", { name: "Logout" })
    ).toBeInTheDocument();
  });

  test("should call logout service when clicked", async () => {
    const user = userEvent.setup();
    logout.mockResolvedValue();

    render(<LogoutButton />);

    await user.click(
      screen.getByRole("button", { name: "Logout" })
    );

    expect(logout).toHaveBeenCalledTimes(1);
  });

  test("should clear credentials after successful logout", async () => {
    const user = userEvent.setup();
    logout.mockResolvedValue();

    render(<LogoutButton />);

    await user.click(
      screen.getByRole("button", { name: "Logout" })
    );

    expect(mockDispatch).toHaveBeenCalledWith(
      clearCredentials()
    );
  });

  test("should navigate to login after successful logout", async () => {
    const user = userEvent.setup();
    logout.mockResolvedValue();

    render(<LogoutButton />);

    await user.click(
      screen.getByRole("button", { name: "Logout" })
    );

    expect(mockNavigate).toHaveBeenCalledWith("/login", {
      replace: true,
    });
  });

  test("should handle logout failure without clearing credentials or navigating", async () => {
    const user = userEvent.setup();
    const error = new Error("Logout failed");
    const consoleErrorSpy = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    logout.mockRejectedValue(error);

    render(<LogoutButton />);

    await user.click(
      screen.getByRole("button", { name: "Logout" })
    );

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      "Logout failed:",
      error
    );

    expect(mockDispatch).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });
});
