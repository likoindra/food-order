import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Input from "./Input";

describe("Input", () => {
  test("should render input correctly", () => {
    render(<Input name="username" />);

    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });

  test("should use text as the default input type", () => {
    render(<Input name="username" />);

    expect(screen.getByRole("textbox")).toHaveAttribute("type", "text");
  });

  test("should use custom id when provided", () => {
    render(<Input id="custom-id" name="username" />);

    expect(document.getElementById("custom-id")).toBeInTheDocument();
  });

  test("should use name as fallback id", () => {
    render(<Input name="username" />);

    expect(document.getElementById("username")).toBeInTheDocument();
  });

  test("should associate label with input", () => {
    render(<Input id="email" name="email" label="Email Address" />);

    expect(screen.getByLabelText("Email Address")).toBeInTheDocument();
  });

  test("should mark input as required", () => {
    render(<Input name="email" label="Email" required />);

    expect(screen.getByLabelText(/Email/)).toBeRequired();
    expect(screen.getByText("*")).toBeInTheDocument();
  });

  test("should display placeholder", () => {
    render(<Input name="email" placeholder="Enter your email" />);

    expect(screen.getByPlaceholderText("Enter your email")).toBeInTheDocument();
  });

  test("should display the provided value", () => {
    render(<Input name="username" value="john_doe" onChange={jest.fn()} />);

    expect(screen.getByRole("textbox")).toHaveValue("john_doe");
  });

  test("should call onChange when input value changes", async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();

    render(<Input name="username" value="" onChange={handleChange} />);

    await user.type(screen.getByRole("textbox"), "john");

    expect(handleChange).toHaveBeenCalled();
  });

  test("should disable input when disabled is true", () => {
    render(<Input name="username" disabled />);

    expect(screen.getByRole("textbox")).toBeDisabled();
  });

  test("should render password input with hidden value by default", () => {
    render(
      <Input
        name="password"
        type="password"
        value="secret123"
        onChange={jest.fn()}
      />,
    );

    // expect(screen.getByLabelText("Show password")).toBeInTheDocument();
    // expect(screen.getByLabelText("password")).toHaveAttribute(
    //   "type",
    //   "password"
    // );
    expect(
      screen.getByRole("button", { name: "Show password" }),
    ).toBeInTheDocument();

    expect(document.getElementById("password")).toHaveAttribute(
      "type",
      "password",
    );
  });

  test("should show password when toggle is clicked", async () => {
    const user = userEvent.setup();

    render(
      <Input
        name="password"
        label="Password"
        type="password"
        value="secret123"
        onChange={jest.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Show password" }));

    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");

    expect(
      screen.getByRole("button", { name: "Hide password" }),
    ).toBeInTheDocument();
  });

  test("should hide password when toggle is clicked again", async () => {
    const user = userEvent.setup();

    render(
      <Input
        name="password"
        label="Password"
        type="password"
        value="secret123"
        onChange={jest.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Show password" }));

    await user.click(screen.getByRole("button", { name: "Hide password" }));

    expect(screen.getByLabelText("Password")).toHaveAttribute(
      "type",
      "password",
    );

    expect(
      screen.getByRole("button", { name: "Show password" }),
    ).toBeInTheDocument();
  });

  test("should display error message and invalid state", () => {
    render(
      <Input id="email" name="email" label="Email" error="Email is required" />,
    );

    const input = screen.getByLabelText("Email");

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveClass("auth-input-error");
    expect(screen.getByRole("alert")).toHaveTextContent("Email is required");
    expect(input).toHaveAttribute("aria-describedby", "email-error");
  });

  test("should display hint when no error exists", () => {
    render(
      <Input
        id="password"
        name="password"
        label="Password"
        hint="Use at least 8 characters"
      />,
    );

    const input = screen.getByLabelText("Password");

    expect(screen.getByText("Use at least 8 characters")).toBeInTheDocument();

    expect(input).toHaveAttribute("aria-describedby", "password-hint");

    expect(input).toHaveAttribute("aria-invalid", "false");
  });
});
