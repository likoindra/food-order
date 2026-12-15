import { render, screen } from "@testing-library/react";

describe("FoodOrder Testing Setup", () => {
  test("should render a React component", () => {
    render(<h1>FoodOrder Testing Setup</h1>);

    expect(
      screen.getByRole("heading", {
        name: "FoodOrder Testing Setup",
      }),
    ).toBeInTheDocument();
  });
});