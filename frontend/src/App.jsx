import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
  Navigate,
} from "react-router-dom";
import { useSelector } from "react-redux";

// import HomePage from "./pages/HomePage";
// import RestaurantPage from "./pages/RestaurantPage";
// import CartPage from "./pages/CartPage";
// import CheckoutPage from "./pages/CheckoutPage";
// import OrderSuccessPage from "./pages/OrderSuccessPage";
import Navbar from "./components/layout/Navbar";
// import OrdersPage from "./pages/OrdersPage";
// import OrderDetailsPage from "./pages/OrderDetailsPage";
// import RegisterPage from "./pages/auth/RegisterPage";
// import LoginPage from "./pages/auth/LoginPage";
import GuestRoute from "./components/auth/GuestRoute";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AdminRoute from "./components/auth/AdminRoute";
import PageLoader from "./components/common/PageLoader";
import AdminLayout from "./components/layout/AdminLayout";
// import UnauthorizedPage from "./pages/UnauthorizePage";
import ErrorBoundary from "./components/common/ErrorBoundary";

import HomePage from "./pages/HomePage";
import CartPage from "./pages/CartPage";
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

// const HomePage = lazy(() => import("./pages/HomePage"));
const RestaurantPage = lazy(() => import("./pages/RestaurantPage"));
// const CartPage = lazy(() => import("./pages/CartPage"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
const OrderSuccessPage = lazy(() => import("./pages/OrderSuccessPage"));
const OrdersPage = lazy(() => import("./pages/OrdersPage"));
const OrderDetailsPage = lazy(() => import("./pages/OrderDetailsPage"));

const RegisterPage = lazy(() => import("./pages/auth/RegisterPage"));
const LoginPage = lazy(() => import("./pages/auth/LoginPage"));

const UnauthorizedPage = lazy(() => import("./pages/UnauthorizePage"));
const AdminDashboardPage = lazy(
  () => import("./pages/admin/AdminDashboardPage"),
);
const AdminOrdersPage = lazy(() => import("./pages/admin/AdminOrdersPage"));
const AdminOrderDetailsPage = lazy(
  () => import("./pages/admin/AdminOrderDetailsPage"),
);
const AdminRestaurantPage = lazy(
  () => import("./pages/admin/AdminRestaurantPage"),
);
const AdminMenusPage = lazy(() => import("./pages/admin/AdminMenusPage"));

function HomeRoute() {
  //   const { user, isAuthenticated, isInitializing } = useSelector(
  //     (state) => state.auth,
  //   );

  //   console.log("[HomeRoute Debug]", {
  //   userRole: user?.role,
  //   isAuthenticated,
  //   isInitializing,
  //   user,
  // });

  //   if (isInitializing) {
  //     return <PageLoader />;
  //   }

  //   // Redirect admin to dashboard
  //   if (isAuthenticated && user?.role === "ADMIN") {
  //     return <Navigate to="/admin" replace />;
  //   }

  //   return <HomePage />;
  // const { user, isAuthenticated } = useSelector((state) => state.auth);

  // if (isAuthenticated && user?.role === "ADMIN") {
  //   return <Navigate to="/admin" replace />;
  // }

  const { isInitializing } = useSelector((state) => state.auth);

  if (isInitializing) {
    return <PageLoader />;
  }

  return <HomePage />;
}

// function ErrorTest() {
//   throw new Error("Simulated render error for ErrorBoundary testing");

//   return <div>This should never be rendered.</div>;
// }

function AppContent() {
  const location = useLocation();

  const isAuthPage = ["/login", "/register"].includes(location.pathname);

  const isAdminPage = location.pathname.startsWith("/admin");

  return (
    // <BrowserRouter>
    <>
      {!isAuthPage && !isAdminPage && <Navbar />}

      {/* <Navbar /> */}
      <main>
        {/* <ErrorTest /> */}
        {/* add suspense */}
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            <Route path="/" element={<HomeRoute />} />
            <Route
              path="/restaurants/:restaurantId"
              element={<RestaurantPage />}
            />
            <Route path="/cart" element={<CartPage />} />

            {/* Authenticated Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order-success" element={<OrderSuccessPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/orders/:orderId" element={<OrderDetailsPage />} />
            </Route>

            {/* Guest Routes */}
            <Route element={<GuestRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Admin Route */}
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />

                <Route path="orders" element={<AdminOrdersPage />} />

                <Route
                  path="orders/:orderId"
                  element={<AdminOrderDetailsPage />}
                />

                <Route path="restaurants" element={<AdminRestaurantPage />} />

                <Route path="menus" element={<AdminMenusPage />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
    </>
    // </BrowserRouter>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <AppContent />
      </ErrorBoundary>
    </BrowserRouter>
  );
}
