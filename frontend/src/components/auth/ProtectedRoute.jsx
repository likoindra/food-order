import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

const ProtectedRoute = () => {
  const { isAuthenticated, isInitializing } = useSelector(
    (state) => state.auth,
  );

  const location = useLocation();

  if (isInitializing) {
    return <div>Checking authentication...</div>;
  }

  // Redirect guest to Login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
