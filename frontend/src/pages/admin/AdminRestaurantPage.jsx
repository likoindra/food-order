import { useEffect, useState, useMemo } from "react";
import {
  createAdminRestaurant,
  getAdminRestaurants,
  updateAdminRestaurant,
  updateAdminRestaurantStatus,
} from "../../services/adminService";
import { formatCurrency } from "../../utils/formatCurrency";
import "../../styles/admin/admin-restaurants.css";

const RESTAURANT_STATUS_CONFIG = {
  true: { label: "Active", className: "active" },
  false: { label: "Inactive", className: "inactive" },
};

const INITIAL_RESTAURANT_FORM = {
  name: "",
  description: "",
  category: "",
  image: "",
  deliveryTime: "",
  deliveryFee: "",
};

function RestaurantImage({ restaurant }) {
  const [imageError, setImageError] = useState(false);

  if (!restaurant.image || imageError) {
    return <div className="admin-restaurant-image-placeholder">No Image</div>;
  }

  return (
    <img
      src={restaurant.image}
      alt={restaurant.name}
      className="admin-restaurant-image"
      loading="lazy"
      onError={() => setImageError(true)}
    />
  );
}

export default function AdminRestaurantsPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState(INITIAL_RESTAURANT_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");

  // Edit Restaurant State
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState(null);
  const [editFormData, setEditFormData] = useState(INITIAL_RESTAURANT_FORM);
  const [editFormErrors, setEditFormErrors] = useState({});
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editSubmitError, setEditSubmitError] = useState("");

  // Restaurant Status State
  const [statusUpdatingId, setStatusUpdatingId] = useState(null);
  const [statusUpdateError, setStatusUpdateError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchRestaurants = async () => {
      try {
        if (restaurants.length === 0) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }

        setError("");

        const result = await getAdminRestaurants();

        if (!isMounted) return;

        setRestaurants(Array.isArray(result) ? result : []);
      } catch (err) {
        if (!isMounted) return;

        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to retrieve restaurants.",
        );
      } finally {
        if (isMounted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    fetchRestaurants();

    return () => {
      isMounted = false;
    };
  }, [retryKey]);

  const handleRetry = () => {
    setRetryKey((prev) => prev + 1);
  };

  const handleEditRestaurant = (restaurant) => {
    setEditingRestaurant(restaurant);

    setEditFormData({
      name: restaurant.name || "",
      description: restaurant.description || "",
      category: restaurant.category || "",
      image: restaurant.image || "",
      deliveryTime: restaurant.deliveryTime || "",
      deliveryFee: String(restaurant.deliveryFee ?? ""),
    });

    setEditFormErrors({});
    setEditSubmitError("");
    setSubmitSuccess("");
    setShowEditForm(true);
  };

  const totalRestaurants = restaurants.length;

  const activeRestaurants = restaurants.filter(
    (restaurant) => restaurant.isActive,
  ).length;
  const inactiveRestaurants = totalRestaurants - activeRestaurants;

  const filteredRestaurants = useMemo(() => {
    const keyword = searchInput.trim().toLowerCase();

    return restaurants.filter((restaurant) => {
      const matchesSearch =
        !keyword ||
        restaurant.name?.toLowerCase().includes(keyword) ||
        restaurant.category?.toLowerCase().includes(keyword) ||
        restaurant.description?.toLowerCase().includes(keyword);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && restaurant.isActive) ||
        (statusFilter === "inactive" && !restaurant.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [restaurants, searchInput, statusFilter]);

  const totalPages = Math.ceil(filteredRestaurants.length / limit);

  const paginatedRestaurants = useMemo(() => {
    const startIndex = (page - 1) * limit;

    return filteredRestaurants.slice(startIndex, startIndex + limit);
  }, [filteredRestaurants, page, limit]);

  const handleSearchChange = (event) => {
    setSearchInput(event.target.value);
    setPage(1);
  };

  const handleStatusChange = (event) => {
    setStatusFilter(event.target.value);
    setPage(1);
  };

  const handleLimitChange = (event) => {
    setLimit(Number(event.target.value));
    setPage(1);
  };

  const renderRestaurantStatus = (isActive) => {
    const status =
      RESTAURANT_STATUS_CONFIG[String(isActive)] ||
      RESTAURANT_STATUS_CONFIG.false;

    return (
      <span className={`admin-restaurant-status ${status.className}`}>
        {status.label}
      </span>
    );
  };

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

  const validateRestaurantForm = (data = formData) => {
    const errors = {};

    if (!data.name.trim()) {
      errors.name = "Restaurant name is required.";
    }

    if (!data.description.trim()) {
      errors.description = "Description is required.";
    }

    if (!data.category.trim()) {
      errors.category = "Category is required.";
    }

    if (data.image.trim() && !/^https?:\/\/.+/i.test(data.image.trim())) {
      errors.image = "Please enter a valid image URL.";
    }

    if (!data.deliveryTime.trim()) {
      errors.deliveryTime = "Delivery time is required.";
    }

    if (
      data.deliveryFee === "" ||
      !Number.isInteger(Number(data.deliveryFee)) ||
      Number(data.deliveryFee) < 0
    ) {
      errors.deliveryFee = "Delivery fee must be a non-negative integer.";
    }

    return errors;
  };

  const resetCreateForm = () => {
    setFormData(INITIAL_RESTAURANT_FORM);
    setFormErrors({});
    setSubmitError("");
    setSubmitSuccess("");
  };

  const resetEditForm = () => {
    setEditFormData(INITIAL_RESTAURANT_FORM);
    setEditFormErrors({});
    setEditSubmitError("");
    setEditingRestaurant(null);
  };

  const handleCreateRestaurant = async (event) => {
    event.preventDefault();

    const errors = validateRestaurantForm();

    setFormErrors(errors);
    setSubmitError("");

    if (Object.keys(errors).length > 0) return;

    try {
      setSubmitting(true);

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        category: formData.category.trim(),
        deliveryTime: formData.deliveryTime.trim(),
        deliveryFee: Number(formData.deliveryFee),
        image: formData.image.trim() || null,
      };

      await createAdminRestaurant(payload);

      setShowCreateForm(false);
      setFormData(INITIAL_RESTAURANT_FORM);
      setFormErrors({});
      setSubmitSuccess("Restaurant created successfully.");

      setPage(1);
      setSearchInput("");
      setStatusFilter("all");
      setRetryKey((prev) => prev + 1);
    } catch (err) {
      setSubmitError(
        err.response?.data?.message ||
          err.message ||
          "Failed to create restaurant.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateRestaurant = async (event) => {
    event.preventDefault();

    if (!editingRestaurant) return;

    const errors = validateRestaurantForm(editFormData);

    setEditFormErrors(errors);
    setEditSubmitError("");

    if (Object.keys(errors).length > 0) return;

    try {
      setEditSubmitting(true);

      const payload = {
        name: editFormData.name.trim(),
        description: editFormData.description.trim(),
        category: editFormData.category.trim(),
        deliveryTime: editFormData.deliveryTime.trim(),
        deliveryFee: Number(editFormData.deliveryFee),
        image: editFormData.image.trim() || null,
      };

      await updateAdminRestaurant(editingRestaurant.id, payload);

      setShowEditForm(false);
      setEditingRestaurant(null);
      setEditFormData(INITIAL_RESTAURANT_FORM);
      setEditFormErrors({});
      setEditSubmitError("");

      setSubmitSuccess("Restaurant updated successfully.");

      setRetryKey((prev) => prev + 1);
    } catch (err) {
      setEditSubmitError(
        err.response?.data?.message ||
          err.message ||
          "Failed to update restaurant.",
      );
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleToggleRestaurantStatus = async (restaurant) => {
    const nextStatus = !restaurant.isActive;

    const action = nextStatus ? "activate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${restaurant.name}?`,
    );

    if (!confirmed) return;

    try {
      setStatusUpdatingId(restaurant.id);
      setStatusUpdateError("");

      await updateAdminRestaurantStatus(restaurant.id, nextStatus);

      setRestaurants((prev) =>
        prev.map((item) =>
          item.id === restaurant.id ? { ...item, isActive: nextStatus } : item,
        ),
      );

      setSubmitSuccess(
        `${restaurant.name} successfully ${nextStatus ? "activated" : "deactivated"}.`,
      );
    } catch (err) {
      setStatusUpdateError(
        err.response?.data?.message ||
          err.message ||
          "Failed to update restaurant status.",
      );
    } finally {
      setStatusUpdatingId(null);
    }
  };

  return (
    <div className="admin-restaurants-page">
      <div className="admin-restaurants-header">
        <div>
          <h1>Restaurant Management</h1>
          <p>Manage and monitor all registered restaurants.</p>
        </div>

        <button
          type="button"
          className="admin-restaurants-create-button"
          onClick={() => {
            resetCreateForm();
            setShowCreateForm(true);
          }}
        >
          + Add Restaurant
        </button>
      </div>

      {submitSuccess && (
        <div className="admin-restaurants-success" role="status">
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

      {statusUpdateError && (
        <div className="admin-restaurants-form-error" role="alert">
          {statusUpdateError}
          <button
            type="button"
            onClick={() => setStatusUpdateError("")}
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      {showCreateForm && (
        <div
          className="admin-restaurants-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !submitting) {
              setShowCreateForm(false);
              resetCreateForm();
            }
          }}
        >
          <section
            className="admin-restaurants-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-restaurant-title"
          >
            <div className="admin-restaurants-modal-header">
              <div>
                <h2 id="create-restaurant-title">Create Restaurant</h2>
                <p>Enter the restaurant information below.</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowCreateForm(false);
                  resetCreateForm();
                }}
                disabled={submitting}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateRestaurant}>
              <div className="admin-restaurants-form-group">
                <label htmlFor="restaurant-name">Restaurant Name *</label>
                <input
                  id="restaurant-name"
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  placeholder="Enter restaurant name"
                />
                {formErrors.name && <small>{formErrors.name}</small>}
              </div>

              <div className="admin-restaurants-form-group">
                <label htmlFor="restaurant-description">Description *</label>
                <textarea
                  id="restaurant-description"
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  placeholder="Enter restaurant description"
                  rows={3}
                />
                {formErrors.description && (
                  <small>{formErrors.description}</small>
                )}
              </div>

              <div className="admin-restaurants-form-group">
                <label htmlFor="restaurant-category">Category *</label>
                <input
                  id="restaurant-category"
                  name="category"
                  value={formData.category}
                  onChange={handleFormChange}
                  placeholder="Example: Indonesian Food"
                />
                {formErrors.category && <small>{formErrors.category}</small>}
              </div>

              <div className="admin-restaurants-form-group">
                <label htmlFor="restaurant-image">Image URL</label>
                <input
                  id="restaurant-image"
                  name="image"
                  type="url"
                  value={formData.image}
                  onChange={handleFormChange}
                  placeholder="https://example.com/image.jpg"
                />
                {formErrors.image && <small>{formErrors.image}</small>}
              </div>

              <div className="admin-restaurants-form-row">
                <div className="admin-restaurants-form-group">
                  <label htmlFor="restaurant-delivery-time">
                    Delivery Time *
                  </label>
                  <input
                    id="restaurant-delivery-time"
                    name="deliveryTime"
                    value={formData.deliveryTime}
                    onChange={handleFormChange}
                    placeholder="Example: 20-30 min"
                  />
                  {formErrors.deliveryTime && (
                    <small>{formErrors.deliveryTime}</small>
                  )}
                </div>

                <div className="admin-restaurants-form-group">
                  <label htmlFor="restaurant-delivery-fee">
                    Delivery Fee (Rp) *
                  </label>
                  <input
                    id="restaurant-delivery-fee"
                    name="deliveryFee"
                    type="number"
                    min="0"
                    step="1"
                    value={formData.deliveryFee}
                    onChange={handleFormChange}
                    placeholder="Example: 10000"
                  />
                  {formErrors.deliveryFee && (
                    <small>{formErrors.deliveryFee}</small>
                  )}
                </div>
              </div>

              {submitError && (
                <p className="admin-restaurants-form-error" role="alert">
                  {submitError}
                </p>
              )}

              <div className="admin-restaurants-form-actions">
                <button
                  type="button"
                  className="admin-restaurants-cancel-button"
                  onClick={() => {
                    setShowCreateForm(false);
                    resetCreateForm();
                  }}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-restaurants-submit-button"
                  disabled={submitting}
                >
                  {submitting ? "Creating..." : "Create Restaurant"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {showEditForm && editingRestaurant && (
        <div
          className="admin-restaurants-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !editSubmitting) {
              setShowEditForm(false);
              resetEditForm();
            }
          }}
        >
          <section
            className="admin-restaurants-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-restaurant-title"
          >
            <div className="admin-restaurants-modal-header">
              <div>
                <h2 id="edit-restaurant-title">Edit Restaurant</h2>
                <p>Update the restaurant information below.</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowEditForm(false);
                  resetEditForm();
                }}
                disabled={editSubmitting}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpdateRestaurant}>
              <div className="admin-restaurants-form-group">
                <label htmlFor="edit-restaurant-name">Restaurant Name *</label>
                <input
                  id="edit-restaurant-name"
                  name="name"
                  value={editFormData.name}
                  onChange={handleEditFormChange}
                  placeholder="Enter restaurant name"
                />
                {editFormErrors.name && <small>{editFormErrors.name}</small>}
              </div>

              <div className="admin-restaurants-form-group">
                <label htmlFor="edit-restaurant-description">
                  Description *
                </label>
                <textarea
                  id="edit-restaurant-description"
                  name="description"
                  value={editFormData.description}
                  onChange={handleEditFormChange}
                  placeholder="Enter restaurant description"
                  rows={3}
                />
                {editFormErrors.description && (
                  <small>{editFormErrors.description}</small>
                )}
              </div>

              <div className="admin-restaurants-form-group">
                <label htmlFor="edit-restaurant-category">Category *</label>
                <input
                  id="edit-restaurant-category"
                  name="category"
                  value={editFormData.category}
                  onChange={handleEditFormChange}
                  placeholder="Example: Indonesian Food"
                />
                {editFormErrors.category && (
                  <small>{editFormErrors.category}</small>
                )}
              </div>

              <div className="admin-restaurants-form-group">
                <label htmlFor="edit-restaurant-image">Image URL</label>
                <input
                  id="edit-restaurant-image"
                  name="image"
                  type="url"
                  value={editFormData.image}
                  onChange={handleEditFormChange}
                  placeholder="https://example.com/image.jpg"
                />
                {editFormErrors.image && <small>{editFormErrors.image}</small>}
              </div>

              <div className="admin-restaurants-form-row">
                <div className="admin-restaurants-form-group">
                  <label htmlFor="edit-restaurant-delivery-time">
                    Delivery Time *
                  </label>
                  <input
                    id="edit-restaurant-delivery-time"
                    name="deliveryTime"
                    value={editFormData.deliveryTime}
                    onChange={handleEditFormChange}
                    placeholder="Example: 20-30 min"
                  />
                  {editFormErrors.deliveryTime && (
                    <small>{editFormErrors.deliveryTime}</small>
                  )}
                </div>

                <div className="admin-restaurants-form-group">
                  <label htmlFor="edit-restaurant-delivery-fee">
                    Delivery Fee (Rp) *
                  </label>
                  <input
                    id="edit-restaurant-delivery-fee"
                    name="deliveryFee"
                    type="number"
                    min="0"
                    step="1"
                    value={editFormData.deliveryFee}
                    onChange={handleEditFormChange}
                    placeholder="Example: 10000"
                  />
                  {editFormErrors.deliveryFee && (
                    <small>{editFormErrors.deliveryFee}</small>
                  )}
                </div>
              </div>

              {editSubmitError && (
                <p className="admin-restaurants-form-error" role="alert">
                  {editSubmitError}
                </p>
              )}

              <div className="admin-restaurants-form-actions">
                <button
                  type="button"
                  className="admin-restaurants-cancel-button"
                  onClick={() => {
                    setShowEditForm(false);
                    resetEditForm();
                  }}
                  disabled={editSubmitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-restaurants-submit-button"
                  disabled={editSubmitting}
                >
                  {editSubmitting ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {!loading && !error && (
        <div className="admin-restaurant-summary">
          <article className="admin-restaurant-summary-card">
            <span>Total Restaurants</span>
            <strong>{totalRestaurants}</strong>
          </article>

          <article className="admin-restaurant-summary-card">
            <span>Active Restaurants</span>
            <strong className="active-count">{activeRestaurants}</strong>
          </article>

          <article className="admin-restaurant-summary-card">
            <span>Inactive Restaurants</span>
            <strong className="inactive-count">{inactiveRestaurants}</strong>
          </article>
        </div>
      )}

      <div className="admin-restaurants-content">
        <div className="admin-restaurants-table-header">
          <div>
            <h2>All Restaurants</h2>
            <p>
              {loading
                ? "Loading restaurant data..."
                : error
                  ? "Unable to retrieve restaurant data"
                  : `${filteredRestaurants.length} restaurants found`}
            </p>
            {refreshing && (
              <span className="admin-restaurants-refreshing">
                Refreshing data...
              </span>
            )}
          </div>

          {!loading && !error && restaurants.length > 0 && (
            <div className="admin-restaurants-toolbar">
              <input
                type="search"
                className="admin-restaurants-search"
                placeholder="Search restaurants..."
                value={searchInput}
                onChange={handleSearchChange}
                aria-label="Search restaurants"
              />

              <select
                className="admin-restaurants-filter"
                value={statusFilter}
                onChange={handleStatusChange}
                aria-label="Filter restaurant status"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>

              <select
                className="admin-restaurants-limit"
                value={limit}
                onChange={handleLimitChange}
                aria-label="Restaurants per page"
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
              </select>
            </div>
          )}
        </div>

        {loading ? (
          <div className="admin-restaurants-state" role="status">
            <div className="admin-restaurants-spinner" />
            <p>Loading restaurants...</p>
          </div>
        ) : error ? (
          <div
            className="admin-restaurants-state admin-restaurants-error"
            role="alert"
          >
            <h3>Unable to load restaurants</h3>
            <p>{error}</p>

            <button
              type="button"
              className="admin-restaurants-state-button"
              onClick={handleRetry}
            >
              Try Again
            </button>
          </div>
        ) : filteredRestaurants.length === 0 ? (
          <div className="admin-restaurants-state">
            <h3>No restaurants found</h3>
            <p>
              {restaurants.length === 0
                ? "There are currently no restaurants registered in the system."
                : "Try adjusting your search keyword or status filter."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="admin-restaurants-desktop-view">
              <div className="admin-restaurants-table-wrapper">
                <table className="admin-restaurants-table">
                  <thead>
                    <tr>
                      <th>Restaurant</th>
                      <th>Category</th>
                      <th>Rating</th>
                      <th>Delivery Time</th>
                      <th>Delivery Fee</th>
                      <th>Menus</th>
                      <th>Orders</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedRestaurants.map((restaurant) => (
                      <tr key={restaurant.id}>
                        <td>
                          <div className="admin-restaurant-info">
                            <div className="admin-restaurant-image-wrapper">
                              <RestaurantImage restaurant={restaurant} />
                            </div>

                            <div className="admin-restaurant-name">
                              <strong>{restaurant.name}</strong>
                              <span>{restaurant.description || "-"}</span>
                            </div>
                          </div>
                        </td>

                        <td>{restaurant.category || "-"}</td>

                        <td>
                          <span className="admin-restaurant-rating">
                            <span aria-hidden="true">★</span>
                            {Number(restaurant.rating || 0).toFixed(1)}
                          </span>
                        </td>

                        <td>{restaurant.deliveryTime || "-"}</td>

                        <td className="admin-restaurant-fee">
                          {formatCurrency(restaurant.deliveryFee)}
                        </td>

                        <td>{restaurant._count?.menus ?? 0}</td>

                        <td>{restaurant._count?.orders ?? 0}</td>

                        <td>{renderRestaurantStatus(restaurant.isActive)}</td>
                        <td>
                          <div className="admin-restaurant-actions">
                            <button
                              type="button"
                              className="admin-btn admin-btn-edit"
                              onClick={() => handleEditRestaurant(restaurant)}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              className={`admin-btn ${
                                restaurant.isActive
                                  ? "admin-btn-deactivate"
                                  : "admin-btn-activate"
                              }`}
                              onClick={() =>
                                handleToggleRestaurantStatus(restaurant)
                              }
                              disabled={statusUpdatingId === restaurant.id}
                            >
                              {statusUpdatingId === restaurant.id
                                ? "Updating..."
                                : restaurant.isActive
                                  ? "Deactivate"
                                  : "Activate"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Restaurant Cards */}
            <div className="admin-restaurants-mobile-view">
              {paginatedRestaurants.map((restaurant) => (
                <article className="admin-restaurant-card" key={restaurant.id}>
                  <div className="admin-restaurant-card-header">
                    <div className="admin-restaurant-image-wrapper">
                      <RestaurantImage restaurant={restaurant} />
                    </div>

                    <div className="admin-restaurant-card-title">
                      <strong>{restaurant.name}</strong>
                      <span>{restaurant.category || "-"}</span>
                    </div>

                    {renderRestaurantStatus(restaurant.isActive)}
                  </div>

                  <p className="admin-restaurant-description">
                    {restaurant.description || "-"}
                  </p>

                  <div className="admin-restaurant-card-details">
                    <div>
                      <span>Rating</span>
                      <strong>
                        ★ {Number(restaurant.rating || 0).toFixed(1)}
                      </strong>
                    </div>

                    <div>
                      <span>Delivery Time</span>
                      <strong>{restaurant.deliveryTime || "-"}</strong>
                    </div>

                    <div>
                      <span>Delivery Fee</span>
                      <strong>{formatCurrency(restaurant.deliveryFee)}</strong>
                    </div>

                    <div>
                      <span>Total Menus</span>
                      <strong>{restaurant._count?.menus ?? 0}</strong>
                    </div>

                    <div>
                      <span>Total Orders</span>
                      <strong>{restaurant._count?.orders ?? 0}</strong>
                    </div>
                  </div>

                  <div className="admin-restaurant-card-actions">
                    <button
                      type="button"
                      className={`admin-restaurant-status-button ${
                        restaurant.isActive ? "deactivate" : "activate"
                      }`}
                      onClick={() => handleToggleRestaurantStatus(restaurant)}
                      disabled={statusUpdatingId !== null}
                    >
                      {statusUpdatingId === restaurant.id
                        ? "Updating..."
                        : restaurant.isActive
                          ? "Deactivate"
                          : "Activate"}
                    </button>
                    <button
                      type="button"
                      className="admin-restaurant-edit-button"
                      onClick={() => handleEditRestaurant(restaurant)}
                      aria-label={`Edit ${restaurant.name}`}
                    >
                      Edit
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {totalPages > 0 && (
              <div className="admin-restaurants-pagination">
                <span>
                  Showing {(page - 1) * limit + 1}–
                  {Math.min(page * limit, filteredRestaurants.length)} of{" "}
                  {filteredRestaurants.length} restaurants
                </span>

                <div className="admin-restaurants-pagination-actions">
                  <button
                    type="button"
                    disabled={page === 1}
                    onClick={() => setPage((prev) => prev - 1)}
                  >
                    Previous
                  </button>

                  <span>
                    Page {page} of {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((prev) => prev + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
