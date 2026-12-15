import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import RestaurantCard from "./RestaurantCard";
import { formatCurrency } from "../../utils/formatCurrency";

const mockRestaurant = {
  id: "restaurant-1",
  name: "Burger House",
  image: "/images/burger-house.jpg",
  rating: 4.8,
  category: "Burgers",
  deliveryTime: "20-30 min",
  deliveryFee: 10000,
};

const renderRestaurantCard = (restaurant = mockRestaurant) => {
  return render(
    <MemoryRouter>
      <RestaurantCard restaurant={restaurant} />
    </MemoryRouter>,
  );
};

describe("RestaurantCard", () => {
  test("should render restaurant name", () => {
    renderRestaurantCard();

    expect(
      screen.getByRole("heading", { name: "Burger House" }),
    ).toBeInTheDocument();
  });

  test("should display restaurant rating", () => {
    renderRestaurantCard();

    expect(screen.getByText("★ 4.8")).toBeInTheDocument();
  });

  test("should display restaurant category", () => {
    renderRestaurantCard();

    expect(screen.getByText("Burgers")).toBeInTheDocument();
  });

  test("should display delivery time and formatted delivery fee", () => {
    renderRestaurantCard();

    const formattedFee = formatCurrency(mockRestaurant.deliveryFee).replace(
      /\s/g,
      "",
    );

    const deliveryInfo = screen.getByText((content, element) => {
      return (
        element.tagName.toLowerCase() === "small" &&
        content.replace(/\s/g, "").includes("20-30min") &&
        content.replace(/\s/g, "").includes(formattedFee)
      );
    });

    expect(deliveryInfo).toBeInTheDocument();
  });

  test("should render restaurant image with correct alt text", () => {
    renderRestaurantCard();

    const image = screen.getByRole("img", {
      name: "Burger House",
    });

    expect(image).toHaveAttribute("src", "/images/burger-house.jpg");
  });

  test("should navigate to the correct restaurant detail page", () => {
    renderRestaurantCard();

    expect(screen.getByRole("link", { name: /Burger House/ })).toHaveAttribute(
      "href",
      "/restaurants/restaurant-1",
    );
  });
});
