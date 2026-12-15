
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import LogoutButton from "../common/ButtonLogout";

import "../../styles/admin/admin-header.css";

const pageTitles = {
  "/admin": "Dashboard",
  "/admin/orders": "Order Management",
  "/admin/restaurants": "Restaurant Management",
  "/admin/menus": "Menu Management",
};

export default function AdminHeader({ onMenuClick }) {
  const location = useLocation();

  const user = useSelector((state) => state.auth.user);

  const pageTitle = pageTitles[location.pathname] || "Admin";

  const adminName = user?.name || "Administrator";

  const adminRole =
    user?.role === "ADMIN" ? "Administrator" : user?.role || "Admin";

  const avatarInitial = adminName.trim().charAt(0).toUpperCase();

  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <button
          type="button"
          className="admin-menu-toggle"
          aria-label="Toggle sidebar"
          onClick={onMenuClick}
        >
          ☰
        </button>

        <div>
          <h1>{pageTitle}</h1>
          <p>Manage your FoodOrder platform</p>
        </div>
      </div>

      <div className="admin-header-actions">
        <div className="admin-header-profile">
          <div className="admin-profile-avatar">
            {avatarInitial}
          </div>

          <div className="admin-profile-info">
            <strong>{adminName}</strong>
            <span>{adminRole}</span>
          </div>
        </div>

        <div className="admin-header-logout">
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
