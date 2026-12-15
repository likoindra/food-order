import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

const GuestRoute = () => {
  const { user,isAuthenticated, isInitializing } = useSelector(
    (state) => state.auth,
  );

  if (isInitializing) {
    return <div>Checking authentication...</div>;
  }

  if (isAuthenticated) {
    const redirectTo = user?.role === "ADMIN" ? "/admin" : "/";

    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
};

export default GuestRoute;
