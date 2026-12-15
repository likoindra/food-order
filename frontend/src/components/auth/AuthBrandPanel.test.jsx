import { render, screen } from "@testing-library/react";
import AuthBrandPanel from "./AuthBrandPanel";

describe("AuthBrandPanel", () => {
  test("should render brand panel", () => {
    const { container } = render(<AuthBrandPanel />);

    expect(container.querySelector(".auth-brand-panel")).toBeInTheDocument();
  });

  //   test("should render FoodOrder logo", () => {
  //     render(<AuthBrandPanel />);

  //     expect(screen.getByText("FoodOrder", { exact: false })).toBeInTheDocument();
  //   });

  test("should render FoodOrder logo", () => {
    const { container } = render(<AuthBrandPanel />);

    expect(container.querySelector(".auth-brand-logo")).toHaveTextContent(
      "FoodOrder.",
    );
  });

  test("should render brand eyebrow text", () => {
    render(<AuthBrandPanel />);

    expect(
      screen.getByText("YOUR FOOD JOURNEY STARTS HERE"),
    ).toBeInTheDocument();
  });

  test("should render brand headline", () => {
    render(<AuthBrandPanel />);

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: /good food,\s*good mood\./i,
      }),
    ).toBeInTheDocument();
  });

  test("should render brand description", () => {
    render(<AuthBrandPanel />);

    expect(
      screen.getByText(
        /Discover your favorite meals and enjoy delicious moments delivered right to your doorstep./i,
      ),
    ).toBeInTheDocument();
  });

  test("should render brand image and dynamic footer year", () => {
    render(<AuthBrandPanel />);

    const image = screen.getByRole("img", {
      name: "Delicious burger served with fresh ingredients",
    });

    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute(
      "src",
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1000&q=85",
    );

    expect(
      screen.getByText(
        `© ${new Date().getFullYear()} FoodOrder. Made for food lovers.`,
      ),
    ).toBeInTheDocument();
  });
});
