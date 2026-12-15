import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CartSummary from "./CartSummary";
import { formatCurrency } from "../../utils/formatCurrency";

describe("CartSummary", () => {
  const total = 50000;

  test("should render order summary information", () => {
    render(<CartSummary total={total} onCheckout={jest.fn()} />);

    expect(
      screen.getByRole("heading", { name: "Order Summary" }),
    ).toBeInTheDocument();

    expect(screen.getByText("Subtotal")).toBeInTheDocument();
    expect(screen.getByText("Delivery fee")).toBeInTheDocument();
    expect(screen.getByText("Total")).toBeInTheDocument();

    expect(screen.getByText("Calculated at checkout")).toBeInTheDocument();
  });

  test("should display formatted subtotal and total", () => {
    render(<CartSummary total={total} onCheckout={jest.fn()} />);

    // expect(screen.getAllByText(/50\.000/)).toHaveLength(2);
    const formattedTotal = formatCurrency(total).replace(/\s/g, "");

    expect(
      screen.getAllByText(
        (content) => content.replace(/\s/g, "") === formattedTotal,
      ),
    ).toHaveLength(2);
  });

  test("should call onCheckout when checkout button is clicked", async () => {
    const user = userEvent.setup();
    const onCheckout = jest.fn();

    render(<CartSummary total={total} onCheckout={onCheckout} />);

    await user.click(
      screen.getByRole("button", {
        name: "Continue to checkout",
      }),
    );

    expect(onCheckout).toHaveBeenCalledTimes(1);
  });
});
