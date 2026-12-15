
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

const AdminRoute = () => {
  const { user, isAuthenticated, isInitializing } = useSelector(
    (state) => state.auth
  );

// console.log("[AdminRoute]", {
//   user,
//   role: user?.role,
//   isAuthenticated,
//   isInitializing,
// });

  if (isInitializing) {
    return <div>Checking authentication...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== "ADMIN") {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default AdminRoute;
