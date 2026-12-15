import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import OrderPagination from "./OrderPagination";

const defaultProps = {
  page: 2,
  limit: 10,
  totalItems: 45,
  totalPages: 5,
  onPageChange: jest.fn(),
  onLimitChange: jest.fn(),
};

describe("OrderPagination", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should display pagination information", () => {
    render(<OrderPagination {...defaultProps} />);

    expect(
      screen.getByText(
        (content, element) =>
          element.tagName === "SPAN" &&
          content.includes("Showing") &&
          content.includes("orders"),
      ),
    ).toBeInTheDocument();

    expect(screen.getByText("11–20")).toBeInTheDocument();
    expect(screen.getByText("45")).toBeInTheDocument();
  });

  test("should calculate the starting item correctly", () => {
    render(<OrderPagination {...defaultProps} page={3} />);

    expect(screen.getByText("21–30")).toBeInTheDocument();
  });

  test("should not exceed totalItems when calculating the ending item", () => {
    render(<OrderPagination {...defaultProps} page={5} totalPages={5} />);

    expect(screen.getByText("41–45")).toBeInTheDocument();
  });

  test("should display available rows per page options", () => {
    render(<OrderPagination {...defaultProps} />);

    const select = screen.getByLabelText("Rows per page");

    expect(select).toBeInTheDocument();
    expect(
      within(select).getByRole("option", { name: "3" }),
    ).toBeInTheDocument();
    expect(
      within(select).getByRole("option", { name: "10" }),
    ).toBeInTheDocument();
    expect(
      within(select).getByRole("option", { name: "20" }),
    ).toBeInTheDocument();
  });

  test("should call onLimitChange with a number when rows per page changes", async () => {
    const user = userEvent.setup();

    render(<OrderPagination {...defaultProps} />);

    await user.selectOptions(screen.getByLabelText("Rows per page"), "20");

    expect(defaultProps.onLimitChange).toHaveBeenCalledWith(20);
  });

  test("should render nothing when there are no orders", () => {
    const { container } = render(
      <OrderPagination {...defaultProps} totalItems={0} />,
    );

    expect(container.firstChild).toBeNull();
  });

  test("should hide navigation controls when there is only one page", () => {
    render(<OrderPagination {...defaultProps} page={1} totalPages={1} />);

    expect(screen.queryByText("Previous")).not.toBeInTheDocument();
    expect(screen.queryByText("Next")).not.toBeInTheDocument();
  });

  test("should display a maximum of five page numbers", () => {
    render(<OrderPagination {...defaultProps} page={5} totalPages={10} />);

    const desktop = document.querySelector(".pagination-desktop");

    expect(
      within(desktop).getAllByRole("button", {
        name: /^[0-9]+$/,
      }),
    ).toHaveLength(5);
  });

  test("should mark the current page as active", () => {
    render(<OrderPagination {...defaultProps} page={2} />);

    const desktop = document.querySelector(".pagination-desktop");
    const currentPage = within(desktop).getByRole("button", {
      name: "2",
    });

    expect(currentPage).toHaveAttribute("aria-current", "page");
    expect(currentPage).toHaveClass("active");
  });

  test("should navigate to the first page", async () => {
    const user = userEvent.setup();

    render(<OrderPagination {...defaultProps} />);

    await user.click(screen.getByRole("button", { name: "First" }));

    expect(defaultProps.onPageChange).toHaveBeenCalledWith(1);
  });

  test("should navigate to the previous page", async () => {
    const user = userEvent.setup();

    render(<OrderPagination {...defaultProps} />);

    await user.click(screen.getByRole("button", { name: "Previous" }));

    expect(defaultProps.onPageChange).toHaveBeenCalledWith(1);
  });

  test("should navigate to the next page", async () => {
    const user = userEvent.setup();

    render(<OrderPagination {...defaultProps} />);

    await user.click(screen.getByRole("button", { name: "Next" }));

    expect(defaultProps.onPageChange).toHaveBeenCalledWith(3);
  });

  test("should navigate to the last page", async () => {
    const user = userEvent.setup();

    render(<OrderPagination {...defaultProps} />);

    await user.click(screen.getByRole("button", { name: "Last" }));

    expect(defaultProps.onPageChange).toHaveBeenCalledWith(5);
  });

  test("should disable Previous and First buttons on the first page", () => {
    render(<OrderPagination {...defaultProps} page={1} />);

    expect(screen.getByRole("button", { name: "First" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
  });

  test("should disable Next and Last buttons on the last page", () => {
    render(<OrderPagination {...defaultProps} page={5} />);

    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Last" })).toBeDisabled();
  });

  test("should navigate using mobile controls", async () => {
    const user = userEvent.setup();

    render(<OrderPagination {...defaultProps} />);

    await user.click(screen.getByRole("button", { name: "Next page" }));

    expect(defaultProps.onPageChange).toHaveBeenCalledWith(3);
  });

  test("should display the current page indicator on mobile", () => {
    render(<OrderPagination {...defaultProps} />);

    expect(screen.getByText("2 / 5")).toBeInTheDocument();
  });
});
