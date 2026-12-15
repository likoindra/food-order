
import { render, screen } from "@testing-library/react";
import { useSelector } from "react-redux";
import {
  MemoryRouter,
  Routes,
  Route,
} from "react-router-dom";
import GuestRoute from "./GuestRoute";

jest.mock("react-redux", () => ({
  useSelector: jest.fn(),
}));

const renderGuestRoute = () => {
  return render(
    <MemoryRouter initialEntries={["/login"]}>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route
            path="/login"
            element={<div>Login Page</div>}
          />
        </Route>

        <Route
          path="/"
          element={<div>Home Page</div>}
        />

        <Route
          path="/admin"
          element={<div>Admin Dashboard</div>}
        />
      </Routes>
    </MemoryRouter>
  );
};

describe("GuestRoute", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should render guest page when user is not authenticated", () => {
    useSelector.mockImplementation((selector) =>
      selector({
        auth: {
          user: null,
          isAuthenticated: false,
          isInitializing: false,
        },
      })
    );

    renderGuestRoute();

    expect(
      screen.getByText("Login Page")
    ).toBeInTheDocument();
  });

  test("should redirect authenticated customer to home page", () => {
    useSelector.mockImplementation((selector) =>
      selector({
        auth: {
          user: { role: "CUSTOMER" },
          isAuthenticated: true,
          isInitializing: false,
        },
      })
    );

    renderGuestRoute();

    expect(
      screen.getByText("Home Page")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Login Page")
    ).not.toBeInTheDocument();
  });

  test("should redirect authenticated admin to admin dashboard", () => {
    useSelector.mockImplementation((selector) =>
      selector({
        auth: {
          user: { role: "ADMIN" },
          isAuthenticated: true,
          isInitializing: false,
        },
      })
    );

    renderGuestRoute();

    expect(
      screen.getByText("Admin Dashboard")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Login Page")
    ).not.toBeInTheDocument();
  });

  test("should display authentication checking message while initializing", () => {
    useSelector.mockImplementation((selector) =>
      selector({
        auth: {
          user: null,
          isAuthenticated: false,
          isInitializing: true,
        },
      })
    );

    renderGuestRoute();

    expect(
      screen.getByText("Checking authentication...")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Login Page")
    ).not.toBeInTheDocument();
  });

  test("should redirect authenticated user with another role to home page", () => {
    useSelector.mockImplementation((selector) =>
      selector({
        auth: {
          user: { role: "STAFF" },
          isAuthenticated: true,
          isInitializing: false,
        },
      })
    );

    renderGuestRoute();

    expect(
      screen.getByText("Home Page")
    ).toBeInTheDocument();
  });
});
