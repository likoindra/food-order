
import { render, screen } from "@testing-library/react";
import OrderStatus from "./OrderStatus";

describe("OrderStatus", () => {
  const statusCases = [
    ["PENDING", "Pending"],
    ["CONFIRMED", "Confirmed"],
    ["PREPARING", "Preparing"],
    ["DELIVERING", "Delivering"],
    ["COMPLETED", "Completed"],
    ["CANCELLED", "Cancelled"],
  ];

  test.each(statusCases)(
    "should display %s status as %s",
    (status, expectedLabel) => {
      render(<OrderStatus status={status} />);

      expect(
        screen.getByText(expectedLabel)
      ).toBeInTheDocument();
    }
  );

  test.each(statusCases)(
    "should apply correct CSS class for %s",
    (status) => {
      const { container } = render(
        <OrderStatus status={status} />
      );

      expect(container.querySelector("span")).toHaveClass(
        `order-status status-${status.toLowerCase()}`
      );
    }
  );

  test("should display original value for unknown status", () => {
    render(<OrderStatus status="UNKNOWN" />);

    expect(screen.getByText("UNKNOWN")).toBeInTheDocument();
  });

  test("should render without status", () => {
    const { container } = render(<OrderStatus />);

    expect(container.querySelector("span")).toHaveClass(
      "order-status",
      "status-undefined"
    );
  });
});
