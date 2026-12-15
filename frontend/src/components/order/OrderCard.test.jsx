
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import OrderCard from "./OrderCard";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

const mockOrder = {
  id: "order-123",
  status: "PENDING",
  createdAt: "2026-12-09T10:00:00.000Z",
  total: 60000,
  restaurant: {
    name: "Burger House",
    image: "/images/burger-house.jpg",
  },
  items: [
    {
      id: "item-1",
      menuName: "Chicken Burger",
      quantity: 2,
      subtotal: 40000,
    },
    {
      id: "item-2",
      menuName: "French Fries",
      quantity: 1,
      subtotal: 20000,
    },
  ],
};

const renderOrderCard = (order = mockOrder) => {
  return render(
    <MemoryRouter>
      <OrderCard order={order} />
    </MemoryRouter>
  );
};

describe("OrderCard", () => {
  test("should render order ID", () => {
    renderOrderCard();

    expect(screen.getByText("ORDER ID")).toBeInTheDocument();
    expect(screen.getByText("order-123")).toBeInTheDocument();
  });

  test("should render restaurant information", () => {
    renderOrderCard();

    expect(
      screen.getByRole("heading", { name: "Burger House" })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("img", { name: "Burger House" })
    ).toHaveAttribute("src", "/images/burger-house.jpg");
  });

  test("should display formatted order date", () => {
    renderOrderCard();

    expect(
      screen.getByText(formatDate(mockOrder.createdAt))
    ).toBeInTheDocument();
  });

  test("should render all ordered items and quantities", () => {
    renderOrderCard();

    expect(
      screen.getByText("Chicken Burger × 2")
    ).toBeInTheDocument();

    expect(
      screen.getByText("French Fries × 1")
    ).toBeInTheDocument();
  });

  test("should display formatted item subtotals", () => {
    renderOrderCard();

    const formattedSubtotals = [
      formatCurrency(40000),
      formatCurrency(20000),
    ];

    formattedSubtotals.forEach((amount) => {
      const normalizedAmount = amount.replace(/\s/g, "");

      expect(
        screen.getByText((content) =>
          content.replace(/\s/g, "") === normalizedAmount
        )
      ).toBeInTheDocument();
    });
  });

  test("should display formatted total payment", () => {
    renderOrderCard();

    const formattedTotal = formatCurrency(
      mockOrder.total
    ).replace(/\s/g, "");

    expect(
      screen.getByText((content, element) =>
        element.tagName.toLowerCase() === "strong" &&
        content.replace(/\s/g, "") === formattedTotal
      )
    ).toBeInTheDocument();
  });

  test("should navigate to the correct order details page", () => {
    renderOrderCard();

    expect(
      screen.getByRole("link", { name: "View Details" })
    ).toHaveAttribute("href", "/orders/order-123");
  });
});
