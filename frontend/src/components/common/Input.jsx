import { useState } from "react";

export default function Input({
  id,
  name,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  error = "",
  hint = "",
  autoComplete,
}) {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const inputType =
    isPassword && showPassword ? "text" : type;

  const inputId = id || name;

  return (
    <div className="auth-field">
      {label && (
        <label className="auth-label" htmlFor={inputId}>
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
      )}

      <div className="auth-input-wrapper">
        <input
          id={inputId}
          className={`auth-input ${
            isPassword ? "has-toggle" : ""
          } ${error ? "auth-input-error" : ""}`}
          type={inputType}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error
              ? `${inputId}-error`
              : hint
                ? `${inputId}-hint`
                : undefined
          }
        />

        {isPassword && (
          <button
            type="button"
            className="auth-password-toggle"
            onClick={() =>
              setShowPassword((previous) => !previous)
            }
            disabled={disabled}
            aria-label={
              showPassword ? "Hide password" : "Show password"
            }
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        )}
      </div>

      {error && (
        <p
          id={`${inputId}-error`}
          className="auth-error-text"
          role="alert"
        >
          {error}
        </p>
      )}

      {!error && hint && (
        <span id={`${inputId}-hint`} className="auth-hint">
          {hint}
        </span>
      )}
    </div>
  );
}