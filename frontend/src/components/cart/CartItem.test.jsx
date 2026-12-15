import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CartItem from "./CartItem";
import { formatCurrency } from "../../utils/formatCurrency";

const mockItem = {
  id: "menu-1",
  name: "Chicken Burger",
  price: 25000,
  image: "/images/chicken-burger.jpg",
  quantity: 2,
};

describe("CartItem", () => {
  test("should render item information", () => {
    render(
      <CartItem
        item={mockItem}
        onDecrease={jest.fn()}
        onIncrease={jest.fn()}
        onRemove={jest.fn()}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Chicken Burger" }),
    ).toBeInTheDocument();

    expect(screen.getByText("2")).toBeInTheDocument();

    // expect(screen.getByText(/25\.000/)).toBeInTheDocument();
    expect(
      screen.getByText(
        (content) =>
          content.replace(/\s/g, "") ===
          formatCurrency(mockItem.price).replace(/\s/g, ""),
      ),
    ).toBeInTheDocument();
  });

  test("should call onDecrease with the correct item ID", async () => {
    const user = userEvent.setup();
    const onDecrease = jest.fn();

    render(
      <CartItem
        item={mockItem}
        onDecrease={onDecrease}
        onIncrease={jest.fn()}
        onRemove={jest.fn()}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: "Decrease Chicken Burger quantity",
      }),
    );

    expect(onDecrease).toHaveBeenCalledTimes(1);
    expect(onDecrease).toHaveBeenCalledWith("menu-1");
  });

  test("should call onIncrease with the correct item ID", async () => {
    const user = userEvent.setup();
    const onIncrease = jest.fn();

    render(
      <CartItem
        item={mockItem}
        onDecrease={jest.fn()}
        onIncrease={onIncrease}
        onRemove={jest.fn()}
      />,
    );

    await user.click(
      screen.getByRole("button", {
        name: "Increase Chicken Burger quantity",
      }),
    );

    expect(onIncrease).toHaveBeenCalledTimes(1);
    expect(onIncrease).toHaveBeenCalledWith("menu-1");
  });

  test("should call onRemove with the correct item ID", async () => {
    const user = userEvent.setup();
    const onRemove = jest.fn();

    render(
      <CartItem
        item={mockItem}
        onDecrease={jest.fn()}
        onIncrease={jest.fn()}
        onRemove={onRemove}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Remove" }));

    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onRemove).toHaveBeenCalledWith("menu-1");
  });
});
