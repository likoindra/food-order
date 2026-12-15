
export default function AdminStatCard({
  title,
  value,
  description,
  icon,
  variant = "default",
}) {
  return (
    <div className={`admin-stat-card admin-stat-card--${variant}`}>
      <div className="admin-stat-card__top">
        <span className="admin-stat-card__title">{title}</span>
        <span className="admin-stat-card__icon" aria-hidden="true">
          {icon}
        </span>
      </div>

      <h3 className="admin-stat-card__value">{value}</h3>

      <p className="admin-stat-card__description">{description}</p>
    </div>
  );
}
