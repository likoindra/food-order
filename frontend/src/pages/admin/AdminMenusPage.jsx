import { useMemo, useState } from "react";
import { formatCurrency } from "../../utils/formatCurrency";
import "../../styles/admin/admin-menus.css";

// Mock Data
const MOCK_MENUS = [
  {
    id: "menu-1",
    name: "Nasi Goreng Special",
    description: "Fried rice with chicken, egg, and vegetables.",
    category: "Main Course",
    price: 25000,
    image: "",
    isAvailable: true,
    restaurantName: "Warung Nusantara",
  },
  {
    id: "menu-2",
    name: "Ayam Geprek",
    description: "Crispy chicken served with spicy sambal.",
    category: "Main Course",
    price: 22000,
    image: "",
    isAvailable: true,
    restaurantName: "Warung Nusantara",
  },
  {
    id: "menu-3",
    name: "Es Teh Manis",
    description: "Freshly brewed sweet iced tea.",
    category: "Beverage",
    price: 8000,
    image: "",
    isAvailable: false,
    restaurantName: "Warung Nusantara",
  },
  {
    id: "menu-4",
    name: "Chicken Burger",
    description: "Grilled chicken burger with fresh vegetables.",
    category: "Fast Food",
    price: 30000,
    image: "",
    isAvailable: true,
    restaurantName: "Burger Corner",
  },
  {
    id: "menu-5",
    name: "French Fries",
    description: "Golden crispy potato fries.",
    category: "Snack",
    price: 15000,
    image: "",
    isAvailable: false,
    restaurantName: "Burger Corner",
  },

  {
    id: "menu-6",
    name: "Mie Goreng Seafood",
    description: "Fried noodles with seafood and vegetables.",
    category: "Main Course",
    price: 28000,
    image: "",
    isAvailable: true,
    restaurantName: "Warung Nusantara",
  },
  {
    id: "menu-7",
    name: "Jus Alpukat",
    description: "Fresh avocado juice.",
    category: "Beverage",
    price: 18000,
    image: "",
    isAvailable: true,
    restaurantName: "Warung Nusantara",
  },
  {
    id: "menu-8",
    name: "Chocolate Milkshake",
    description: "Creamy chocolate milkshake.",
    category: "Beverage",
    price: 20000,
    image: "",
    isAvailable: false,
    restaurantName: "Burger Corner",
  },
  {
    id: "menu-9",
    name: "Cheese Burger",
    description: "Beef burger with melted cheese.",
    category: "Fast Food",
    price: 35000,
    image: "",
    isAvailable: true,
    restaurantName: "Burger Corner",
  },
  {
    id: "menu-10",
    name: "Onion Rings",
    description: "Crispy battered onion rings.",
    category: "Snack",
    price: 16000,
    image: "",
    isAvailable: true,
    restaurantName: "Burger Corner",
  },
  {
    id: "menu-11",
    name: "Pisang Goreng",
    description: "Traditional Indonesian fried banana.",
    category: "Snack",
    price: 12000,
    image: "",
    isAvailable: false,
    restaurantName: "Warung Nusantara",
  },
  {
    id: "menu-12",
    name: "Mineral Water",
    description: "Bottled mineral water.",
    category: "Beverage",
    price: 5000,
    image: "",
    isAvailable: true,
    restaurantName: "Burger Corner",
  },
];

const MENU_STATUS_CONFIG = {
  true: { label: "Available", className: "available" },
  false: { label: "Unavailable", className: "unavailable" },
};

const INITIAL_MENU_FORM = {
  name: "",
  description: "",
  restaurantName: "",
  category: "",
  price: "",
  image: "",
};

function MenuImage({ menu }) {
  const [imageError, setImageError] = useState(false);

  if (!menu.image || imageError) {
    return <div className="admin-menu-image-placeholder">No Image</div>;
  }

  return (
    <img
      src={menu.image}
      alt={menu.name}
      className="admin-menu-image"
      loading="lazy"
      onError={() => setImageError(true)}
    />
  );
}

function MenuStatus({ isAvailable }) {
  const status =
    MENU_STATUS_CONFIG[String(isAvailable)] || MENU_STATUS_CONFIG.false;

  return (
    <span className={`admin-menu-status ${status.className}`}>
      {status.label}
    </span>
  );
}

function MenuLoadingState() {
  return (
    <div
      className="admin-menus-loading"
      role="status"
      aria-label="Loading menus"
    >
      <div className="admin-menus-loading-spinner" />
      <h3>Loading menus...</h3>
      <p>Please wait while we load the menu data.</p>
    </div>
  );
}

function MenuErrorState({ message }) {
  return (
    <div className="admin-menus-state admin-menus-error-state" role="alert">
      <div className="admin-menus-state-icon">!</div>

      <h3>Unable to Load Menus</h3>

      <p>
        {message ||
          "Something went wrong while loading menu data. Please try again later."}
      </p>
    </div>
  );
}

function MenuEmptyState({ hasFilters, onReset }) {
  if (hasFilters) {
    return (
      <div className="admin-menus-state">
        <div className="admin-menus-state-icon">?</div>

        <h3>No Matching Menus</h3>

        <p>
          No menus match your current search or filter selection. Try adjusting
          your filters.
        </p>

        <button
          type="button"
          className="admin-menus-reset-button"
          onClick={onReset}
        >
          Reset Filters
        </button>
      </div>
    );
  }

  return (
    <div className="admin-menus-state">
      <div className="admin-menus-state-icon">+</div>

      <h3>No Menus Available</h3>

      <p>
        There are currently no menus available. Start by adding your first menu.
      </p>
    </div>
  );
}

export default function AdminMenusPage() {
  const [menus, setMenus] = useState(MOCK_MENUS);
  //   const [menus] = useState(MOCK_MENUS);

  const [searchInput, setSearchInput] = useState("");
  const [restaurantFilter, setRestaurantFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState(INITIAL_MENU_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitSuccess, setSubmitSuccess] = useState("");

  const [showEditForm, setShowEditForm] = useState(false);
  const [editingMenu, setEditingMenu] = useState(null);
  const [editFormData, setEditFormData] = useState(INITIAL_MENU_FORM);
  const [editFormErrors, setEditFormErrors] = useState({});

  const totalMenus = menus.length;
  const availableMenus = menus.filter((menu) => menu.isAvailable).length;
  const unavailableMenus = totalMenus - availableMenus;

  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  const restaurantOptions = useMemo(() => {
    return [
      ...new Set(menus.map((menu) => menu.restaurantName).filter(Boolean)),
    ];
  }, [menus]);

  const filteredMenus = useMemo(() => {
    const keyword = searchInput.trim().toLowerCase();

    return menus.filter((menu) => {
      const matchesSearch =
        !keyword ||
        menu.name?.toLowerCase().includes(keyword) ||
        menu.description?.toLowerCase().includes(keyword) ||
        menu.category?.toLowerCase().includes(keyword);

      const matchesRestaurant =
        restaurantFilter === "all" || menu.restaurantName === restaurantFilter;

      const matchesAvailability =
        availabilityFilter === "all" ||
        (availabilityFilter === "available" && menu.isAvailable) ||
        (availabilityFilter === "unavailable" && !menu.isAvailable);

      return matchesSearch && matchesRestaurant && matchesAvailability;
    });
  }, [menus, searchInput, restaurantFilter, availabilityFilter]);

  const totalPages = Math.ceil(filteredMenus.length / limit);

  const paginatedMenus = useMemo(() => {
    const startIndex = (page - 1) * limit;
    return filteredMenus.slice(startIndex, startIndex + limit);
  }, [filteredMenus, page, limit]);

  const handleSearchChange = (event) => {
    setSearchInput(event.target.value);
    setPage(1);
  };

  const handleRestaurantChange = (event) => {
    setRestaurantFilter(event.target.value);
    setPage(1);
  };

  const handleAvailabilityChange = (event) => {
    setAvailabilityFilter(event.target.value);
    setPage(1);
  };

  const handleLimitChange = (event) => {
    setLimit(Number(event.target.value));
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setRestaurantFilter("all");
    setAvailabilityFilter("all");
    setPage(1);
  };

  const startItem = filteredMenus.length === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, filteredMenus.length);

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFormErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validateMenuForm = (data) => {
    const errors = {};

    if (!data.name.trim()) {
      errors.name = "Menu name is required.";
    }

    if (!data.restaurantName) {
      errors.restaurantName = "Please select a restaurant.";
    }

    if (!data.category.trim()) {
      errors.category = "Category is required.";
    }

    if (
      data.price === "" ||
      !Number.isInteger(Number(data.price)) ||
      Number(data.price) < 0
    ) {
      errors.price = "Price must be a non-negative integer.";
    }

    if (data.image.trim() && !/^https?:\/\/.+/i.test(data.image.trim())) {
      errors.image = "Please enter a valid image URL.";
    }

    return errors;
  };

  const resetCreateForm = () => {
    setFormData(INITIAL_MENU_FORM);
    setFormErrors({});
  };

  const handleCreateMenu = (event) => {
    event.preventDefault();

    const errors = validateMenuForm(formData);
    setFormErrors(errors);

    if (Object.keys(errors).length > 0) return;

    const newMenu = {
      id: `menu-${Date.now()}`,
      name: formData.name.trim(),
      description: formData.description.trim(),
      restaurantName: formData.restaurantName,
      category: formData.category.trim(),
      price: Number(formData.price),
      image: formData.image.trim(),
      isAvailable: true,
    };

    setMenus((prev) => [newMenu, ...prev]);

    setShowCreateForm(false);
    resetCreateForm();

    setSearchInput("");
    setRestaurantFilter("all");
    setAvailabilityFilter("all");
    setPage(1);

    setSubmitSuccess("Menu created successfully.");
  };

  const handleOpenEditForm = (menu) => {
    setEditingMenu(menu);

    setEditFormData({
      name: menu.name ?? "",
      description: menu.description ?? "",
      restaurantName: menu.restaurantName ?? "",
      category: menu.category ?? "",
      price: String(menu.price ?? ""),
      image: menu.image ?? "",
    });

    setEditFormErrors({});
    setSubmitSuccess("");
    setShowEditForm(true);
  };

  const handleEditFormChange = (event) => {
    const { name, value } = event.target;

    setEditFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setEditFormErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handleUpdateMenu = (event) => {
    event.preventDefault();

    if (!editingMenu) return;

    const errors = validateMenuForm(editFormData);
    setEditFormErrors(errors);

    if (Object.keys(errors).length > 0) return;

    setMenus((prevMenus) =>
      prevMenus.map((menu) =>
        menu.id === editingMenu.id
          ? {
              ...menu,
              name: editFormData.name.trim(),
              description: editFormData.description.trim(),
              restaurantName: editFormData.restaurantName,
              category: editFormData.category.trim(),
              price: Number(editFormData.price),
              image: editFormData.image.trim(),
            }
          : menu,
      ),
    );

    setShowEditForm(false);
    setEditingMenu(null);
    setEditFormData(INITIAL_MENU_FORM);
    setEditFormErrors({});

    setSubmitSuccess("Menu updated successfully.");
  };

  const handleCloseEditForm = () => {
    setShowEditForm(false);
    setEditingMenu(null);
    setEditFormData(INITIAL_MENU_FORM);
    setEditFormErrors({});
  };

  const handleToggleAvailability = (menuId) => {
    setMenus((prevMenus) =>
      prevMenus.map((menu) =>
        menu.id === menuId
          ? {
              ...menu,
              isAvailable: !menu.isAvailable,
            }
          : menu,
      ),
    );
    
    setPage(1);
    setSubmitSuccess("Menu availability updated successfully.");
  };

  return (
    <div className="admin-menus-page">
      <div className="admin-menus-header">
        <div>
          <h1>Menu Management</h1>
          <p>Manage and monitor all restaurant menus.</p>
        </div>

        <button
          type="button"
          className="admin-menus-create-button"
          onClick={() => {
            resetCreateForm();
            setSubmitSuccess("");
            setShowCreateForm(true);
          }}
        >
          + Add Menu
        </button>
      </div>

      {submitSuccess && (
        <div className="admin-menus-success" role="status">
          {submitSuccess}
          <button
            type="button"
            onClick={() => setSubmitSuccess("")}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      {showCreateForm && (
        <div
          className="admin-menus-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowCreateForm(false);
              resetCreateForm();
            }
          }}
        >
          <section
            className="admin-menus-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-menu-title"
          >
            <div className="admin-menus-modal-header">
              <div>
                <h2 id="create-menu-title">Create Menu</h2>
                <p>Enter the menu information below.</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowCreateForm(false);
                  resetCreateForm();
                }}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateMenu}>
              <div className="admin-menus-form-group">
                <label htmlFor="menu-name">Menu Name *</label>
                <input
                  id="menu-name"
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  placeholder="Enter menu name"
                />
                {formErrors.name && <small>{formErrors.name}</small>}
              </div>

              <div className="admin-menus-form-group">
                <label htmlFor="menu-restaurant">Restaurant *</label>
                <select
                  id="menu-restaurant"
                  name="restaurantName"
                  value={formData.restaurantName}
                  onChange={handleFormChange}
                >
                  <option value="">Select restaurant</option>
                  {restaurantOptions.map((restaurant) => (
                    <option key={restaurant} value={restaurant}>
                      {restaurant}
                    </option>
                  ))}
                </select>
                {formErrors.restaurantName && (
                  <small>{formErrors.restaurantName}</small>
                )}
              </div>

              <div className="admin-menus-form-group">
                <label htmlFor="menu-category">Category *</label>
                <input
                  id="menu-category"
                  name="category"
                  value={formData.category}
                  onChange={handleFormChange}
                  placeholder="Example: Main Course"
                />
                {formErrors.category && <small>{formErrors.category}</small>}
              </div>

              <div className="admin-menus-form-group">
                <label htmlFor="menu-description">Description</label>
                <textarea
                  id="menu-description"
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  placeholder="Enter menu description"
                  rows={3}
                />
              </div>

              <div className="admin-menus-form-group">
                <label htmlFor="menu-price">Price (Rp) *</label>
                <input
                  id="menu-price"
                  name="price"
                  type="number"
                  min="0"
                  step="1"
                  value={formData.price}
                  onChange={handleFormChange}
                  placeholder="Example: 25000"
                />
                {formErrors.price && <small>{formErrors.price}</small>}
              </div>

              <div className="admin-menus-form-group">
                <label htmlFor="menu-image">Image URL</label>
                <input
                  id="menu-image"
                  name="image"
                  type="url"
                  value={formData.image}
                  onChange={handleFormChange}
                  placeholder="https://example.com/menu.jpg"
                />
                {formErrors.image && <small>{formErrors.image}</small>}
              </div>

              <div className="admin-menus-form-note">
                New menus will be created with Available status.
              </div>

              <div className="admin-menus-form-actions">
                <button
                  type="button"
                  className="admin-menus-cancel-button"
                  onClick={() => {
                    setShowCreateForm(false);
                    resetCreateForm();
                  }}
                >
                  Cancel
                </button>

                <button type="submit" className="admin-menus-submit-button">
                  Create Menu
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {showEditForm && (
        <div
          className="admin-menus-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseEditForm();
            }
          }}
        >
          <div className="admin-menus-modal">
            <div className="admin-menus-modal-header">
              <div>
                <h2>Edit Menu</h2>
                <p>Update the information for this menu.</p>
              </div>

              <button
                type="button"
                onClick={handleCloseEditForm}
                aria-label="Close edit menu form"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleUpdateMenu}>
              <div className="admin-menus-form-group">
                <label htmlFor="edit-menu-name">Menu Name *</label>
                <input
                  id="edit-menu-name"
                  name="name"
                  value={editFormData.name}
                  onChange={handleEditFormChange}
                />
                {editFormErrors.name && <small>{editFormErrors.name}</small>}
              </div>

              <div className="admin-menus-form-group">
                <label htmlFor="edit-menu-restaurant">Restaurant *</label>
                <select
                  id="edit-menu-restaurant"
                  name="restaurantName"
                  value={editFormData.restaurantName}
                  onChange={handleEditFormChange}
                >
                  <option value="">Select restaurant</option>
                  {restaurantOptions.map((restaurant) => (
                    <option key={restaurant} value={restaurant}>
                      {restaurant}
                    </option>
                  ))}
                </select>
                {editFormErrors.restaurantName && (
                  <small>{editFormErrors.restaurantName}</small>
                )}
              </div>

              <div className="admin-menus-form-group">
                <label htmlFor="edit-menu-category">Category *</label>
                <input
                  id="edit-menu-category"
                  name="category"
                  value={editFormData.category}
                  onChange={handleEditFormChange}
                />
                {editFormErrors.category && (
                  <small>{editFormErrors.category}</small>
                )}
              </div>

              <div className="admin-menus-form-group">
                <label htmlFor="edit-menu-description">Description</label>
                <textarea
                  id="edit-menu-description"
                  name="description"
                  value={editFormData.description}
                  onChange={handleEditFormChange}
                  rows={3}
                />
              </div>

              <div className="admin-menus-form-group">
                <label htmlFor="edit-menu-price">Price (IDR) *</label>
                <input
                  id="edit-menu-price"
                  name="price"
                  type="number"
                  min="0"
                  step="1"
                  value={editFormData.price}
                  onChange={handleEditFormChange}
                />
                {editFormErrors.price && <small>{editFormErrors.price}</small>}
              </div>

              <div className="admin-menus-form-group">
                <label htmlFor="edit-menu-image">Image URL</label>
                <input
                  id="edit-menu-image"
                  name="image"
                  type="url"
                  value={editFormData.image}
                  onChange={handleEditFormChange}
                />
                {editFormErrors.image && <small>{editFormErrors.image}</small>}
              </div>

              <div className="admin-menus-form-note">
                Updating menu details will not change its availability status.
              </div>

              <div className="admin-menus-form-actions">
                <button
                  type="button"
                  className="admin-menus-cancel-button"
                  onClick={handleCloseEditForm}
                >
                  Cancel
                </button>

                <button type="submit" className="admin-menus-submit-button">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="admin-menu-summary">
        <article className="admin-menu-summary-card">
          <span>Total Menus</span>
          <strong>{totalMenus}</strong>
        </article>

        <article className="admin-menu-summary-card">
          <span>Available Menus</span>
          <strong className="available-count">{availableMenus}</strong>
        </article>

        <article className="admin-menu-summary-card">
          <span>Unavailable Menus</span>
          <strong className="unavailable-count">{unavailableMenus}</strong>
        </article>
      </div>

      <section className="admin-menus-content">
        <div className="admin-menus-table-header">
          <div>
            <h2>All Menus</h2>
            <p>{filteredMenus.length} menus found</p>
          </div>

          <div className="admin-menus-toolbar">
            <input
              type="search"
              className="admin-menus-search"
              placeholder="Search menus..."
              value={searchInput}
              onChange={handleSearchChange}
              aria-label="Search menus"
            />

            <select
              className="admin-menus-filter"
              value={restaurantFilter}
              onChange={handleRestaurantChange}
              aria-label="Filter by restaurant"
            >
              <option value="all">All Restaurants</option>
              {restaurantOptions.map((restaurant) => (
                <option key={restaurant} value={restaurant}>
                  {restaurant}
                </option>
              ))}
            </select>

            <select
              className="admin-menus-filter"
              value={availabilityFilter}
              onChange={handleAvailabilityChange}
              aria-label="Filter menu availability"
            >
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
            </select>

            <select
              className="admin-menus-limit"
              value={limit}
              onChange={handleLimitChange}
              aria-label="Menus per page"
            >
              <option value={5}>5 / page</option>
              <option value={10}>10 / page</option>
              <option value={20}>20 / page</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <MenuLoadingState />
        ) : loadError ? (
          <MenuErrorState message={loadError} />
        ) : filteredMenus.length === 0 ? (
          <MenuEmptyState
            hasFilters={menus.length > 0}
            onReset={handleResetFilters}
          />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="admin-menus-desktop-view">
              <div className="admin-menus-table-wrapper">
                <table className="admin-menus-table">
                  <thead>
                    <tr>
                      <th>Menu</th>
                      <th>Restaurant</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Availability</th>
                      <th>Actions</th>
                      {/* <th>Status</th> */}
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedMenus.map((menu) => (
                      <tr key={menu.id}>
                        <td>
                          <div className="admin-menu-info">
                            <div className="admin-menu-image-wrapper">
                              <MenuImage menu={menu} />
                            </div>

                            <div className="admin-menu-name">
                              <strong>{menu.name}</strong>
                              <span>{menu.description || "-"}</span>
                            </div>
                          </div>
                        </td>

                        <td>{menu.restaurantName || "-"}</td>
                        <td>{menu.category || "-"}</td>

                        <td className="admin-menu-price">
                          {formatCurrency(menu.price)}
                        </td>

                        <td>
                          <MenuStatus isAvailable={menu.isAvailable} />
                        </td>

                        <td>
                          <div className="admin-menus-row-actions">
                            <button
                              type="button"
                              className="admin-menus-edit-button"
                              onClick={() => handleOpenEditForm(menu)}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              className={`admin-menus-availability-button ${
                                menu.isAvailable
                                  ? "unavailable-action"
                                  : "available-action"
                              }`}
                              onClick={() => handleToggleAvailability(menu.id)}
                            >
                              {menu.isAvailable
                                ? "Set Unavailable"
                                : "Set Available"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards */}
            <div className="admin-menus-mobile-view">
              {paginatedMenus.map((menu) => (
                <article className="admin-menu-card" key={menu.id}>
                  <div className="admin-menu-card-header">
                    <div className="admin-menu-image-wrapper">
                      <MenuImage menu={menu} />
                    </div>

                    <div className="admin-menu-card-title">
                      <strong>{menu.name}</strong>
                      <span>{menu.restaurantName || "-"}</span>
                    </div>

                    <MenuStatus isAvailable={menu.isAvailable} />
                  </div>

                  <p className="admin-menu-description">
                    {menu.description || "-"}
                  </p>

                  <div className="admin-menu-card-details">
                    <div>
                      <span>Category</span>
                      <strong>{menu.category || "-"}</strong>
                    </div>

                    <div>
                      <span>Price</span>
                      <strong>{formatCurrency(menu.price)}</strong>
                    </div>
                  </div>

                  <div className="admin-menus-card-actions">
                    <button
                      type="button"
                      className="admin-menus-edit-button"
                      onClick={() => handleOpenEditForm(menu)}
                    >
                      Edit Menu
                    </button>

                    <button
                      type="button"
                      className={`admin-menus-availability-button ${
                        menu.isAvailable
                          ? "unavailable-action"
                          : "available-action"
                      }`}
                      onClick={() => handleToggleAvailability(menu.id)}
                    >
                      {menu.isAvailable ? "Set Unavailable" : "Set Available"}
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination */}
            <div className="admin-menus-pagination">
              <span>
                Showing {startItem}–{endItem} of {filteredMenus.length} menus
              </span>

              <div className="admin-menus-pagination-actions">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((previous) => previous - 1)}
                >
                  Previous
                </button>

                <span>
                  Page {page} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((previous) => previous + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
