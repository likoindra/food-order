
import { Link, NavLink } from "react-router-dom";
import "../../styles/admin/admin-sidebar.css";

const navigationItems = [
  {
    label: "Dashboard",
    path: "/admin",
    end: true,
    icon: "▦",
  },
  {
    label: "Orders",
    path: "/admin/orders",
    icon: "▤",
  },
  {
    label: "Restaurants",
    path: "/admin/restaurants",
    icon: "⌂",
  },
  {
    label: "Menus",
    path: "/admin/menus",
    icon: "☷",
  },
];

export default function AdminSidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          className="admin-sidebar-overlay"
          aria-label="Close sidebar"
          onClick={onClose}
        />
      )}

      <aside className={`admin-sidebar ${isOpen ? "open" : ""}`}>
        <div className="admin-sidebar-brand">
          <span className="admin-brand-name">
            FoodOrder<span>.</span>
          </span>
          <span className="admin-brand-label">ADMIN PANEL</span>
        </div>

        <nav className="admin-sidebar-nav">
          <span className="admin-nav-heading">MANAGEMENT</span>

          {navigationItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `admin-nav-link ${isActive ? "active" : ""}`
              }
              onClick={onClose}
            >
              <span className="admin-nav-icon" aria-hidden="true">
                {item.icon}
              </span>

              <span>{item.label}</span>
            </NavLink>
          ))}

          <span className="admin-nav-heading">STOREFRONT</span>

          <Link
            to="/"
            className="admin-nav-link"
            onClick={onClose}
          >
            <span className="admin-nav-icon" aria-hidden="true">
              ↗
            </span>

            <span>Visit Storefront</span>
          </Link>
        </nav>

        <div className="admin-sidebar-footer">
          <span>FoodOrder Admin</span>
          <small>Management Console</small>
        </div>
      </aside>
    </>
  );
}
