
import { render, screen } from "@testing-library/react";
import { useSelector } from "react-redux";
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";

jest.mock("react-redux", () => ({
  useSelector: jest.fn(),
}));

const LocationProbe = () => {
  const location = useLocation();

  return (
    <div data-testid="redirect-state">
      {JSON.stringify(location.state)}
    </div>
  );
};

const renderProtectedRoute = (initialEntry = "/orders") => {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route
            path="/orders"
            element={<div>Protected Content</div>}
          />
        </Route>

        <Route
          path="/login"
          element={<LocationProbe />}
        />
      </Routes>
    </MemoryRouter>
  );
};

describe("ProtectedRoute", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should render protected content when user is authenticated", () => {
    useSelector.mockImplementation((selector) =>
      selector({
        auth: {
          isAuthenticated: true,
          isInitializing: false,
        },
      })
    );

    renderProtectedRoute();

    expect(
      screen.getByText("Protected Content")
    ).toBeInTheDocument();
  });

  test("should redirect unauthenticated user to login", () => {
    useSelector.mockImplementation((selector) =>
      selector({
        auth: {
          isAuthenticated: false,
          isInitializing: false,
        },
      })
    );

    renderProtectedRoute();

    expect(
      screen.getByTestId("redirect-state")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Protected Content")
    ).not.toBeInTheDocument();
  });

  test("should preserve previous location when redirecting to login", () => {
    useSelector.mockImplementation((selector) =>
      selector({
        auth: {
          isAuthenticated: false,
          isInitializing: false,
        },
      })
    );

    renderProtectedRoute("/orders?status=active");

    const redirectState = JSON.parse(
      screen.getByTestId("redirect-state").textContent
    );

    expect(redirectState.from.pathname).toBe("/orders");
    expect(redirectState.from.search).toBe("?status=active");
  });

  test("should display authentication checking message while initializing", () => {
    useSelector.mockImplementation((selector) =>
      selector({
        auth: {
          isAuthenticated: false,
          isInitializing: true,
        },
      })
    );

    renderProtectedRoute();

    expect(
      screen.getByText("Checking authentication...")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Protected Content")
    ).not.toBeInTheDocument();
  });

  test("should render protected content after initialization when authenticated", () => {
    useSelector.mockImplementation((selector) =>
      selector({
        auth: {
          isAuthenticated: true,
          isInitializing: false,
        },
      })
    );

    renderProtectedRoute();

    expect(
      screen.getByText("Protected Content")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Checking authentication...")
    ).not.toBeInTheDocument();
  });
});
