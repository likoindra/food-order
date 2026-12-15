
import { render, screen } from "@testing-library/react";
import AuthFormPanel from "./AuthFormPanel";

describe("AuthFormPanel", () => {
  test("should render auth form panel section", () => {
    const { container } = render(
      <AuthFormPanel>
        <div>Login Form</div>
      </AuthFormPanel>
    );

    expect(
      container.querySelector(".auth-form-panel")
    ).toBeInTheDocument();
  });

  test("should render animated content container", () => {
    const { container } = render(
      <AuthFormPanel>
        <div>Login Form</div>
      </AuthFormPanel>
    );

    expect(
      container.querySelector(".auth-form-content")
    ).toBeInTheDocument();
  });

  test("should render heading passed as children", () => {
    render(
      <AuthFormPanel>
        <h1>Welcome Back</h1>
      </AuthFormPanel>
    );

    expect(
      screen.getByRole("heading", {
        name: "Welcome Back",
      })
    ).toBeInTheDocument();
  });

  test("should render form passed as children", () => {
    render(
      <AuthFormPanel>
        <form aria-label="Login form">
          <input aria-label="Email" />
          <button type="submit">Sign In</button>
        </form>
      </AuthFormPanel>
    );

    expect(
      screen.getByRole("form", { name: "Login form" })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Sign In" })
    ).toBeInTheDocument();
  });

  test("should render multiple children inside content container", () => {
    const { container } = render(
      <AuthFormPanel>
        <h1>Welcome Back</h1>
        <p>Please sign in to continue.</p>
        <button type="button">Sign In</button>
      </AuthFormPanel>
    );

    const content = container.querySelector(".auth-form-content");

    expect(content).toContainElement(
      screen.getByRole("heading", { name: "Welcome Back" })
    );

    expect(content).toContainElement(
      screen.getByText("Please sign in to continue.")
    );

    expect(content).toContainElement(
      screen.getByRole("button", { name: "Sign In" })
    );
  });
});
