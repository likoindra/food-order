import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import RegisterPage from "./RegisterPage";
import { register } from "../../services/authService";

jest.mock("../../services/authService", () => ({
  register: jest.fn(),
}));

const renderRegisterPage = () => {
  return render(
    <MemoryRouter initialEntries={["/register"]}>
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<div>Login Page</div>} />
      </Routes>
    </MemoryRouter>,
  );
};

const fillRegisterForm = async (user) => {
  await user.type(document.getElementById("register-name"), "John Doe");

  await user.type(
    document.getElementById("register-email"),
    "john@example.com",
  );

  await user.type(document.getElementById("register-phone"), "081234567890");

  await user.type(document.getElementById("register-password"), "password123");

  await user.type(
    document.getElementById("register-confirm-password"),
    "password123",
  );
};

describe("RegisterPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should render registration page with all form fields", () => {
    renderRegisterPage();

    expect(
      screen.getByRole("heading", {
        name: "Create your account",
      }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/Full name/)).toBeInTheDocument();

    expect(screen.getByLabelText(/Email address/)).toBeInTheDocument();

    expect(screen.getByLabelText(/Phone number/)).toBeInTheDocument();

    expect(screen.getByLabelText(/^Password/)).toBeInTheDocument();

    expect(screen.getByLabelText(/Confirm password/)).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Create Account",
      }),
    ).toBeInTheDocument();
  });

  test("should allow user to enter registration details", async () => {
    const user = userEvent.setup();

    renderRegisterPage();

    await fillRegisterForm(user);

    expect(document.getElementById("register-name")).toHaveValue("John Doe");

    expect(document.getElementById("register-email")).toHaveValue(
      "john@example.com",
    );

    expect(document.getElementById("register-phone")).toHaveValue(
      "081234567890",
    );

    expect(document.getElementById("register-password")).toHaveValue(
      "password123",
    );

    expect(document.getElementById("register-confirm-password")).toHaveValue(
      "password123",
    );
  });

  test("should display error when passwords do not match", async () => {
    const user = userEvent.setup();

    renderRegisterPage();

    // Isi semua field yang wajib diisi
    await fillRegisterForm(user);

    // Pastikan password berbeda
    const passwordInput = document.getElementById("register-password");
    const confirmPasswordInput = document.getElementById(
      "register-confirm-password",
    );

    await user.clear(passwordInput);
    await user.type(passwordInput, "password123");

    await user.clear(confirmPasswordInput);
    await user.type(confirmPasswordInput, "different123");

    // Submit form
    await user.click(screen.getByRole("button", { name: "Create Account" }));

    // Validasi pesan error
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Passwords do not match.",
    );

    expect(register).not.toHaveBeenCalled();
  });

  test("should register successfully and redirect to login page", async () => {
    const user = userEvent.setup();

    register.mockResolvedValue({});

    renderRegisterPage();

    await fillRegisterForm(user);

    await user.click(
      screen.getByRole("button", {
        name: "Create Account",
      }),
    );

    await waitFor(() => {
      expect(register).toHaveBeenCalledWith({
        name: "John Doe",
        email: "john@example.com",
        phone: "081234567890",
        password: "password123",
      });
    });

    expect(await screen.findByText("Login Page")).toBeInTheDocument();
  });

  test("should display API error message when registration fails", async () => {
    const user = userEvent.setup();

    register.mockRejectedValue({
      response: {
        data: {
          message: "Email already exists.",
        },
      },
    });

    renderRegisterPage();

    await fillRegisterForm(user);

    await user.click(
      screen.getByRole("button", {
        name: "Create Account",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Email already exists.",
    );
  });

  test("should display default error when API error message is unavailable", async () => {
    const user = userEvent.setup();

    register.mockRejectedValue(new Error("Network Error"));

    renderRegisterPage();

    await fillRegisterForm(user);

    await user.click(
      screen.getByRole("button", {
        name: "Create Account",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Registration failed. Please try again.",
    );
  });

  test("should disable inputs and button while registration is loading", async () => {
    const user = userEvent.setup();

    let resolveRegister;

    register.mockReturnValue(
      new Promise((resolve) => {
        resolveRegister = resolve;
      }),
    );

    renderRegisterPage();

    await fillRegisterForm(user);

    await user.click(
      screen.getByRole("button", {
        name: "Create Account",
      }),
    );

    expect(document.getElementById("register-name")).toBeDisabled();

    expect(document.getElementById("register-email")).toBeDisabled();

    expect(document.getElementById("register-phone")).toBeDisabled();

    expect(document.getElementById("register-password")).toBeDisabled();

    expect(document.getElementById("register-confirm-password")).toBeDisabled();

    expect(
      screen.getByRole("button", {
        name: /Please wait/i,
      }),
    ).toBeDisabled();

    resolveRegister({});
  });

  test("should clear error message when user changes input", async () => {
    const user = userEvent.setup();

    register.mockRejectedValue({
      response: {
        data: {
          message: "Email already exists.",
        },
      },
    });

    renderRegisterPage();

    await fillRegisterForm(user);

    await user.click(
      screen.getByRole("button", {
        name: "Create Account",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Email already exists.",
    );

    await user.type(document.getElementById("register-name"), "A");

    await waitFor(() => {
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });
});
