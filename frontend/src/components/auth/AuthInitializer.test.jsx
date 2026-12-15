
import { render, screen, waitFor } from "@testing-library/react";
import { useDispatch } from "react-redux";
import { refreshSession } from "../../services/api";
import {
  clearCredentials,
  setInitializing,
} from "../../features/auth/authSlice";
import AuthInitializer from "./AuthInitializer";

jest.mock("react-redux", () => ({
  useDispatch: jest.fn(),
}));

jest.mock("../../services/api", () => ({
  refreshSession: jest.fn(),
}));

describe("AuthInitializer", () => {
  const mockDispatch = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    useDispatch.mockReturnValue(mockDispatch);
  });

  test("should render children immediately", () => {
    refreshSession.mockResolvedValue({});

    render(
      <AuthInitializer>
        <div>FoodOrder App</div>
      </AuthInitializer>
    );

    expect(screen.getByText("FoodOrder App")).toBeInTheDocument();
  });

  test("should call refreshSession when component mounts", async () => {
    refreshSession.mockResolvedValue({});

    render(
      <AuthInitializer>
        <div>FoodOrder App</div>
      </AuthInitializer>
    );

    await waitFor(() => {
      expect(refreshSession).toHaveBeenCalledTimes(1);
    });
  });

  test("should not clear credentials when refreshSession succeeds", async () => {
    refreshSession.mockResolvedValue({});

    render(
      <AuthInitializer>
        <div>FoodOrder App</div>
      </AuthInitializer>
    );

    await waitFor(() => {
      expect(mockDispatch).toHaveBeenCalledWith(
        setInitializing(false)
      );
    });

    expect(mockDispatch).not.toHaveBeenCalledWith(
      clearCredentials()
    );
  });

  test("should clear credentials when refreshSession fails", async () => {
    refreshSession.mockRejectedValue(
      new Error("Session expired")
    );

    render(
      <AuthInitializer>
        <div>FoodOrder App</div>
      </AuthInitializer>
    );

    await waitFor(() => {
      expect(mockDispatch).toHaveBeenCalledWith(
        clearCredentials()
      );
    });
  });

  test("should set initializing to false after refreshSession fails", async () => {
    refreshSession.mockRejectedValue(
      new Error("Session expired")
    );

    render(
      <AuthInitializer>
        <div>FoodOrder App</div>
      </AuthInitializer>
    );

    await waitFor(() => {
      expect(mockDispatch).toHaveBeenCalledWith(
        setInitializing(false)
      );
    });

    expect(mockDispatch).toHaveBeenCalledWith(
      clearCredentials()
    );
  });
});
