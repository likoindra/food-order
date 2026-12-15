import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MenuItemCard from "./MenuItemCard";
import { formatCurrency } from "../../utils/formatCurrency";

const mockMenu = {
  id: "menu-1",
  name: "Chicken Burger",
  description: "Grilled chicken burger with fresh vegetables",
  price: 25000,
  image: "/images/chicken-burger.jpg",
};

describe("MenuItemCard", () => {
  test("should render menu name and description", () => {
    render(<MenuItemCard menu={mockMenu} onAddToCart={jest.fn()} />);

    expect(
      screen.getByRole("heading", { name: "Chicken Burger" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Grilled chicken burger with fresh vegetables"),
    ).toBeInTheDocument();
  });

  test("should display formatted menu price", () => {
    render(<MenuItemCard menu={mockMenu} onAddToCart={jest.fn()} />);

    // expect(screen.getByText(/25\.000/)).toBeInTheDocument();
    expect(
      screen.getByText(
        (content) =>
          content.replace(/\s/g, "") ===
          formatCurrency(mockMenu.price).replace(/\s/g, ""),
      ),
    ).toBeInTheDocument();
  });

  test("should render menu image with correct alt text", () => {
    render(<MenuItemCard menu={mockMenu} onAddToCart={jest.fn()} />);

    const image = screen.getByRole("img", {
      name: "Chicken Burger",
    });

    expect(image).toHaveAttribute("src", "/images/chicken-burger.jpg");
  });

  test("should call onAddToCart with the correct menu when Add is clicked", async () => {
    const user = userEvent.setup();
    const onAddToCart = jest.fn();

    render(<MenuItemCard menu={mockMenu} onAddToCart={onAddToCart} />);

    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(onAddToCart).toHaveBeenCalledTimes(1);
    expect(onAddToCart).toHaveBeenCalledWith(mockMenu);
  });
});
