
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Button from "./Button";

describe("Button", () => {
  test("should render button children", () => {
    render(<Button>Submit Order</Button>);

    expect(
      screen.getByRole("button", { name: "Submit Order" })
    ).toBeInTheDocument();
  });

  test("should use button as the default type", () => {
    render(<Button>Click Me</Button>);

    expect(
      screen.getByRole("button", { name: "Click Me" })
    ).toHaveAttribute("type", "button");
  });

  test("should support a custom button type", () => {
    render(<Button type="submit">Submit</Button>);

    expect(
      screen.getByRole("button", { name: "Submit" })
    ).toHaveAttribute("type", "submit");
  });

  test("should use primary as the default variant", () => {
    render(<Button>Default Button</Button>);

    expect(
      screen.getByRole("button", { name: "Default Button" })
    ).toHaveClass("btn", "btn-primary");
  });

  test("should apply a custom variant", () => {
    render(<Button variant="outline">Cancel</Button>);

    expect(
      screen.getByRole("button", { name: "Cancel" })
    ).toHaveClass("btn-outline");
  });

  test("should apply a custom className", () => {
    render(<Button className="custom-button">Save</Button>);

    expect(
      screen.getByRole("button", { name: "Save" })
    ).toHaveClass("custom-button");
  });

  test("should call onClick when clicked", async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();

    render(<Button onClick={handleClick}>Add to Cart</Button>);

    await user.click(
      screen.getByRole("button", { name: "Add to Cart" })
    );

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  test("should not call onClick when disabled", async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();

    render(
      <Button disabled onClick={handleClick}>
        Disabled Button
      </Button>
    );

    const button = screen.getByRole("button", {
      name: "Disabled Button",
    });

    expect(button).toBeDisabled();

    await user.click(button);

    expect(handleClick).not.toHaveBeenCalled();
  });

  test("should display loading state and disable the button", () => {
    const handleClick = jest.fn();

    render(
      <Button loading onClick={handleClick}>
        Submit Order
      </Button>
    );

    const button = screen.getByRole("button", {
      name: "Please wait...",
    });

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button.querySelector(".auth-spinner")).toBeInTheDocument();
  });

  test("should apply full width class when fullWidth is true", () => {
    render(<Button fullWidth>Login</Button>);

    expect(
      screen.getByRole("button", { name: "Login" })
    ).toHaveClass("auth-submit-button");
  });
});
