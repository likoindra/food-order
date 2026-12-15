import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useDispatch } from "react-redux";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import LoginPage from "./LoginPage";
import { login } from "../../services/authService";
import { setCredentials } from "../../features/auth/authSlice";

jest.mock("react-redux", () => ({
  useDispatch: jest.fn(),
}));

jest.mock("../../services/authService", () => ({
  login: jest.fn(),
}));

describe("LoginPage", () => {
  const mockDispatch = jest.fn();

  const renderLoginPage = (initialEntries = ["/login"]) => {
    return render(
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<div>Home Page</div>} />
          <Route path="/admin" element={<div>Admin Dashboard</div>} />
        </Routes>
      </MemoryRouter>,
    );
  };

  const fillLoginForm = async (user) => {
    await user.type(document.getElementById("login-email"), "user@example.com");

    await user.type(document.getElementById("login-password"), "password123");
  };

  beforeEach(() => {
    jest.clearAllMocks();
    useDispatch.mockReturnValue(mockDispatch);
  });

  test("should render login page with heading and form", () => {
    renderLoginPage();

    expect(
      screen.getByRole("heading", {
        name: "Sign in to your account",
      }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/Email address/)).toBeInTheDocument();

    expect(screen.getByLabelText(/Password/)).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Sign In" })).toBeInTheDocument();
  });

  test("should allow user to enter email and password", async () => {
    const user = userEvent.setup();

    renderLoginPage();

    await fillLoginForm(user);

    expect(screen.getByLabelText(/Email address/)).toHaveValue(
      "user@example.com",
    );

    expect(screen.getByLabelText(/Password/)).toHaveValue("password123");
  });

  test("should display registration success message", () => {
    renderLoginPage([
      {
        pathname: "/login",
        state: { registrationSuccess: true },
      },
    ]);

    expect(
      screen.getByText("Account created successfully. You can now sign in."),
    ).toBeInTheDocument();
  });

  test("should login customer and redirect to home page", async () => {
    const user = userEvent.setup();

    login.mockResolvedValue({
      data: {
        user: { id: "1", role: "CUSTOMER" },
        accessToken: "customer-token",
      },
    });

    renderLoginPage();

    await fillLoginForm(user);

    await user.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith({
        email: "user@example.com",
        password: "password123",
      });
    });

    expect(await screen.findByText("Home Page")).toBeInTheDocument();
  });

  test("should login admin and redirect to admin dashboard", async () => {
    const user = userEvent.setup();

    login.mockResolvedValue({
      data: {
        user: { id: "2", role: "ADMIN" },
        accessToken: "admin-token",
      },
    });

    renderLoginPage();

    await fillLoginForm(user);

    await user.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByText("Admin Dashboard")).toBeInTheDocument();
  });

  test("should dispatch setCredentials after successful login", async () => {
    const user = userEvent.setup();

    const userData = { id: "1", role: "CUSTOMER" };
    const accessToken = "customer-token";

    login.mockResolvedValue({
      data: {
        user: userData,
        accessToken,
      },
    });

    renderLoginPage();

    await fillLoginForm(user);

    await user.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() => {
      expect(mockDispatch).toHaveBeenCalledWith(
        setCredentials({
          user: userData,
          accessToken,
        }),
      );
    });
  });

  test("should display API error message when login fails", async () => {
    const user = userEvent.setup();

    login.mockRejectedValue({
      response: {
        data: {
          message: "Invalid email or password.",
        },
      },
    });

    renderLoginPage();

    await fillLoginForm(user);

    await user.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password.",
    );
  });

  test("should display default error message when API error message is unavailable", async () => {
    const user = userEvent.setup();

    login.mockRejectedValue(new Error("Network error"));

    renderLoginPage();

    await fillLoginForm(user);

    await user.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Login failed. Please try again.",
    );
  });

  test("should disable inputs and button while login is loading", async () => {
    const user = userEvent.setup();

    let resolveLogin;

    login.mockReturnValue(
      new Promise((resolve) => {
        resolveLogin = resolve;
      }),
    );

    renderLoginPage();

    await fillLoginForm(user);

    await user.click(screen.getByRole("button", { name: "Sign In" }));

    expect(screen.getByLabelText(/Email address/)).toBeDisabled();

    expect(screen.getByLabelText(/Password/)).toBeDisabled();

    expect(
      screen.getByRole("button", { name: "Please wait..." }),
    ).toBeDisabled();

    resolveLogin({
      data: {
        user: { id: "1", role: "CUSTOMER" },
        accessToken: "customer-token",
      },
    });
  });

  test("should clear error message when user changes input", async () => {
    const user = userEvent.setup();

    login.mockRejectedValue({
      response: {
        data: {
          message: "Invalid email or password.",
        },
      },
    });

    renderLoginPage();

    await fillLoginForm(user);

    await user.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password.",
    );

    await user.type(screen.getByLabelText(/Email address/), "a");

    await waitFor(() => {
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });
});
