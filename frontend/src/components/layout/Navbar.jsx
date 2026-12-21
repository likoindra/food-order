
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectCartCount } from "../../features/cart/cartSlice";
import LogoutButton from "../common/ButtonLogout";
import "../../styles/layout/navbar.css";

export default function Navbar() {
  const cartCount = useSelector(selectCartCount);

  const { user, isAuthenticated, isInitializing } = useSelector(
    (state) => state.auth,
  );

  const isAdmin = user?.role === "ADMIN";

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="navbar">
      <Link to="/" className="brand" onClick={closeMenu}>
        FoodOrder<span>.</span>
      </Link>

      <button
        type="button"
        className={`menu-toggle ${isMenuOpen ? "active" : ""}`}
        aria-label={
          isMenuOpen ? "Close navigation menu" : "Open navigation menu"
        }
        aria-expanded={isMenuOpen}
        aria-controls="navbar-navigation"
        onClick={() => setIsMenuOpen((prev) => !prev)}
      >
        <span />
        <span />
        <span />
      </button>

      <nav
        id="navbar-navigation"
        className={`nav-links ${isMenuOpen ? "open" : ""}`}
      >
        {!isInitializing && (
          <>
            {/* <NavLink to="/" end onClick={closeMenu}>
              Explore
            </NavLink> */}

            <NavLink
              to="/cart"
              className="cart-link"
              onClick={closeMenu}
            >
              Cart
              <span className="cart-count">{cartCount}</span>
            </NavLink>

            {isAuthenticated ? (
              <>
                <NavLink to="/orders" onClick={closeMenu}>
                  My Orders
                </NavLink>

                {isAdmin && (
                  <NavLink to="/admin" onClick={closeMenu}>
                    Admin Dashboard
                  </NavLink>
                )}

                <LogoutButton />
              </>
            ) : (
              <>
                <NavLink to="/login" onClick={closeMenu}>
                  Login
                </NavLink>

                <NavLink to="/register" onClick={closeMenu}>
                  Register
                </NavLink>
              </>
            )}
          </>
        )}
      </nav>

      {isMenuOpen && (
        <button
          className="nav-overlay"
          aria-label="Close navigation menu"
          onClick={closeMenu}
        />
      )}
    </header>
  );
}
