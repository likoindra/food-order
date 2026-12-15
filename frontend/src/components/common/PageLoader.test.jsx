
import { render, screen } from "@testing-library/react";
import PageLoader from "./PageLoader";

describe("PageLoader", () => {
  test("should render page loader", () => {
    const { container } = render(<PageLoader />);

    expect(container.querySelector(".page-loader")).toBeInTheDocument();
  });

  test("should display loading message", () => {
    render(<PageLoader />);

    expect(
      screen.getByText("Preparing your experience...")
    ).toBeInTheDocument();
  });

  test("should have status role for accessibility", () => {
    render(<PageLoader />);

    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  test("should have polite live announcement", () => {
    render(<PageLoader />);

    expect(screen.getByRole("status")).toHaveAttribute(
      "aria-live",
      "polite"
    );
  });

  test("should render loading spinner", () => {
    const { container } = render(<PageLoader />);

    expect(
      container.querySelector(".page-loader__spinner")
    ).toBeInTheDocument();
  });
});
