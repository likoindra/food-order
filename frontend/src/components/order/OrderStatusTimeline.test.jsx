
import { render, screen } from "@testing-library/react";
import OrderStatusTimeline from "./OrderStatusTimeline";

describe("OrderStatusTimeline", () => {
  const steps = [
    "Order Placed",
    "Order Confirmed",
    "Preparing",
    "Delivering",
    "Completed",
  ];

  test("should render order tracking heading", () => {
    render(<OrderStatusTimeline status="PENDING" />);

    expect(
      screen.getByRole("heading", { name: "Order Tracking" })
    ).toBeInTheDocument();
  });

  test("should render all order steps", () => {
    render(<OrderStatusTimeline status="PENDING" />);

    steps.forEach((step) => {
      expect(screen.getByText(step)).toBeInTheDocument();
    });
  });

  test("should mark current status as active", () => {
    const { container } = render(
      <OrderStatusTimeline status="PREPARING" />
    );

    const activeStep = container.querySelector(
      ".timeline-step.active"
    );

    expect(activeStep).toBeInTheDocument();

    expect(
      activeStep.querySelector("strong")
    ).toHaveTextContent("Preparing");

    expect(
      screen.getByText("Current Status")
    ).toBeInTheDocument();
  });

  test("should mark previous steps as completed", () => {
    const { container } = render(
      <OrderStatusTimeline status="DELIVERING" />
    );

    const completedSteps = container.querySelectorAll(
      ".timeline-step.completed"
    );

    expect(completedSteps).toHaveLength(3);

    completedSteps.forEach((step) => {
      expect(
        step.querySelector(".timeline-indicator")
      ).toHaveTextContent("✓");
    });
  });

  test("should mark only the current step as active", () => {
    const { container } = render(
      <OrderStatusTimeline status="CONFIRMED" />
    );

    expect(
      container.querySelectorAll(".timeline-step.active")
    ).toHaveLength(1);
  });

  test("should display cancellation information", () => {
    const { container } = render(
      <OrderStatusTimeline status="CANCELLED" />
    );

    expect(
      screen.getByText("Order Cancelled")
    ).toBeInTheDocument();

    expect(
      screen.getByText("This order has been cancelled.")
    ).toBeInTheDocument();

    expect(
      container.querySelector(".timeline-cancelled")
    ).toBeInTheDocument();

    expect(
      container.querySelector(".timeline")
    ).not.toBeInTheDocument();
  });

  test("should display unavailable message for unknown status", () => {
    render(<OrderStatusTimeline status="UNKNOWN" />);

    expect(
      screen.getByText("Order status is currently unavailable.")
    ).toBeInTheDocument();
  });

  test("should not render timeline steps for unknown status", () => {
    const { container } = render(
      <OrderStatusTimeline status="UNKNOWN" />
    );

    expect(
      container.querySelector(".timeline")
    ).not.toBeInTheDocument();
  });
});
