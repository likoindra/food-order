import { motion } from "motion/react";

export default function Button({
  children,
  onClick,
  type = "button",
  disabled = false,
  variant = "primary",
  loading = false,
  fullWidth = false,
  className = "",
}) {
  const isDisabled = disabled || loading;

  return (
    <motion.button
      type={type}
      className={[
        "btn",
        `btn-${variant}`,
        className,
        fullWidth ? "auth-submit-button" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={onClick}
      disabled={isDisabled}
      aria-busy={loading}
      whileHover={
        isDisabled ? undefined : { scale: 1.015 }
      }
      whileTap={
        isDisabled ? undefined : { scale: 0.98 }
      }
      transition={{ duration: 0.18 }}
    >
      {loading ? (
        <span className="auth-button-content">
          <span className="auth-spinner" />
          Please wait...
        </span>
      ) : (
        children
      )}
    </motion.button>
  );
}