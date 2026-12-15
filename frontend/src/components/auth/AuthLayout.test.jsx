
import { render, screen } from "@testing-library/react";
import AuthLayout from "./AuthLayout";

jest.mock("./AuthBrandPanel", () => {
  return function MockAuthBrandPanel() {
    return <div>Brand Panel</div>;
  };
});

jest.mock("./AuthFormPanel", () => {
  return function MockAuthFormPanel({ children }) {
    return (
      <div data-testid="auth-form-panel">
        {children}
      </div>
    );
  };
});

describe("AuthLayout", () => {
  test("should render auth page container", () => {
    const { container } = render(
      <AuthLayout>
        <div>Login Form</div>
      </AuthLayout>
    );

    expect(
      container.querySelector(".auth-page")
    ).toBeInTheDocument();
  });

  test("should render AuthBrandPanel", () => {
    render(
      <AuthLayout>
        <div>Login Form</div>
      </AuthLayout>
    );

    expect(
      screen.getByText("Brand Panel")
    ).toBeInTheDocument();
  });

  test("should render AuthFormPanel", () => {
    render(
      <AuthLayout>
        <div>Login Form</div>
      </AuthLayout>
    );

    expect(
      screen.getByTestId("auth-form-panel")
    ).toBeInTheDocument();
  });

  test("should render children inside AuthFormPanel", () => {
    render(
      <AuthLayout>
        <div>Login Form</div>
      </AuthLayout>
    );

    const formPanel = screen.getByTestId("auth-form-panel");

    expect(formPanel).toContainElement(
      screen.getByText("Login Form")
    );
  });

  test("should render multiple children inside AuthFormPanel", () => {
    render(
      <AuthLayout>
        <h1>Welcome Back</h1>
        <button type="button">Sign In</button>
      </AuthLayout>
    );

    const formPanel = screen.getByTestId("auth-form-panel");

    expect(
      screen.getByText("Welcome Back")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Sign In" })
    ).toBeInTheDocument();

    expect(formPanel).toContainElement(
      screen.getByText("Welcome Back")
    );
  });
});
