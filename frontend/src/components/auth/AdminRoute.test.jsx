
import { render, screen } from "@testing-library/react";
import { useSelector } from "react-redux";
import {
  MemoryRouter,
  Routes,
  Route,
} from "react-router-dom";
import AdminRoute from "./AdminRoute";

jest.mock("react-redux", () => ({
  useSelector: jest.fn(),
}));

const renderAdminRoute = () => {
  return render(
    <MemoryRouter initialEntries={["/admin"]}>
      <Routes>
        <Route element={<AdminRoute />}>
          <Route
            path="/admin"
            element={<div>Admin Dashboard</div>}
          />
        </Route>

        <Route
          path="/login"
          element={<div>Login Page</div>}
        />

        <Route
          path="/unauthorized"
          element={<div>Unauthorized Page</div>}
        />
      </Routes>
    </MemoryRouter>
  );
};

describe("AdminRoute", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should render admin page when user is authenticated as ADMIN", () => {
    useSelector.mockImplementation((selector) =>
      selector({
        auth: {
          user: { role: "ADMIN" },
          isAuthenticated: true,
          isInitializing: false,
        },
      })
    );

    renderAdminRoute();

    expect(
      screen.getByText("Admin Dashboard")
    ).toBeInTheDocument();
  });

  test("should redirect authenticated customer to unauthorized page", () => {
    useSelector.mockImplementation((selector) =>
      selector({
        auth: {
          user: { role: "CUSTOMER" },
          isAuthenticated: true,
          isInitializing: false,
        },
      })
    );

    renderAdminRoute();

    expect(
      screen.getByText("Unauthorized Page")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Admin Dashboard")
    ).not.toBeInTheDocument();
  });

  test("should redirect unauthenticated user to login page", () => {
    useSelector.mockImplementation((selector) =>
      selector({
        auth: {
          user: null,
          isAuthenticated: false,
          isInitializing: false,
        },
      })
    );

    renderAdminRoute();

    expect(
      screen.getByText("Login Page")
    ).toBeInTheDocument();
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

    renderAdminRoute();

    expect(
      screen.getByText("Checking authentication...")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Admin Dashboard")
    ).not.toBeInTheDocument();
  });

  test("should redirect authenticated user without role to unauthorized page", () => {
    useSelector.mockImplementation((selector) =>
      selector({
        auth: {
          user: {},
          isAuthenticated: true,
          isInitializing: false,
        },
      })
    );

    renderAdminRoute();

    expect(
      screen.getByText("Unauthorized Page")
    ).toBeInTheDocument();
  });
});
