
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";

import AuthLayout from "../../components/auth/AuthLayout";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

import {
  authContainerVariants,
  authItemVariants,
} from "../../animations/authAnimations";

import { register } from "../../services/authService";

const RegisterPage = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;

    const updatedForm = {
      ...form,
      [name]: value,
    };

    setForm(updatedForm);
    setError("");

    setFieldErrors((previous) => {
      const updatedErrors = { ...previous };

      delete updatedErrors[name];

      if (name === "password" || name === "confirmPassword") {
        if (
          updatedForm.confirmPassword &&
          updatedForm.password !== updatedForm.confirmPassword
        ) {
          updatedErrors.confirmPassword = "Passwords do not match.";
        } else {
          delete updatedErrors.confirmPassword;
        }
      }

      return updatedErrors;
    });
  };

  const validateForm = () => {
    const errors = {};

    const name = form.name.trim();
    const email = form.email.trim();
    const phone = form.phone.trim();
    const password = form.password;
    const confirmPassword = form.confirmPassword;

    if (!name) {
      errors.name = "Full name is required.";
    } else if (name.length < 2) {
      errors.name = "Name must contain at least 2 characters.";
    } else if (name.length > 100) {
      errors.name = "Name must not exceed 100 characters.";
    }

    if (!email) {
      errors.email = "Email address is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      errors.email = "Please enter a valid email address.";
    } else if (email.length > 255) {
      errors.email = "Email must not exceed 255 characters.";
    }

    if (!phone) {
      errors.phone = "Phone number is required.";
    } else if (phone.length > 20) {
      errors.phone = "Phone number must not exceed 20 characters.";
    }

    if (!password) {
      errors.password = "Password is required.";
    } else if (password.length < 8) {
      errors.password = "Password must contain at least 8 characters.";
    } else if (password.length > 72) {
      errors.password = "Password must not exceed 72 characters.";
    }

    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your password.";
    } else if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }

    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    const validationErrors = validateForm();

    setFieldErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...payload } = form;

      payload.name = payload.name.trim();
      payload.email = payload.email.trim();
      payload.phone = payload.phone.trim();

      await register(payload);

      navigate("/login", {
        replace: true,
        state: {
          registrationSuccess: true,
        },
      });
    } catch (error) {
      const responseData = error.response?.data;
      const backendErrors = responseData?.errors;

      if (backendErrors && typeof backendErrors === "object") {
        const mappedErrors = {};

        Object.entries(backendErrors).forEach(([field, messages]) => {
          if (Array.isArray(messages) && messages.length > 0) {
            mappedErrors[field] = messages[0];
          }
        });

        if (Object.keys(mappedErrors).length > 0) {
          setFieldErrors(mappedErrors);
          setError("");
        } else {
          setError(
            responseData?.message ||
              "Registration failed. Please try again.",
          );
        }
      } else {
        setError(
          responseData?.message ||
            "Registration failed. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-heading">
        <motion.span
          className="auth-brand-eyebrow"
          style={{ color: "var(--auth-primary)" }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          JOIN FOODORDER
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
        >
          Create your account
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.14 }}
        >
          Sign up and discover delicious meals around you.
        </motion.p>
      </div>

      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            key="register-error"
            className="auth-alert"
            role="alert"
            initial={{
              opacity: 0,
              height: 0,
              y: -8,
            }}
            animate={{
              opacity: 1,
              height: "auto",
              y: 0,
            }}
            exit={{
              opacity: 0,
              height: 0,
              y: -8,
            }}
            transition={{ duration: 0.25 }}
            style={{
              overflow: "hidden",
              marginBottom: 20,
            }}
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.form
        className="auth-form"
        onSubmit={handleSubmit}
        noValidate
        variants={authContainerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={authItemVariants}>
          <Input
            id="register-name"
            name="name"
            label="Full name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            autoComplete="name"
            required
            disabled={loading}
            error={fieldErrors.name}
          />
        </motion.div>

        <motion.div variants={authItemVariants}>
          <Input
            id="register-email"
            name="email"
            label="Email address"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            autoComplete="email"
            required
            disabled={loading}
            error={fieldErrors.email}
          />
        </motion.div>

        <motion.div variants={authItemVariants}>
          <Input
            id="register-phone"
            name="phone"
            label="Phone number"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="Enter your phone number"
            autoComplete="tel"
            required
            disabled={loading}
            error={fieldErrors.phone}
          />
        </motion.div>

        <motion.div variants={authItemVariants}>
          <Input
            id="register-password"
            name="password"
            label="Password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Create a password"
            autoComplete="new-password"
            required
            disabled={loading}
            error={fieldErrors.password}
            hint="Use at least 8 characters."
          />
        </motion.div>

        <motion.div variants={authItemVariants}>
          <Input
            id="register-confirm-password"
            name="confirmPassword"
            label="Confirm password"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm your password"
            autoComplete="new-password"
            required
            disabled={loading}
            error={fieldErrors.confirmPassword}
          />
        </motion.div>

        <motion.div variants={authItemVariants}>
          <Button type="submit" loading={loading} disabled={loading} fullWidth>
            Create Account
          </Button>
        </motion.div>
      </motion.form>

      <motion.div
        className="auth-footer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.65, duration: 0.4 }}
      >
        Already have an account? <Link to="/login">Sign in</Link>
      </motion.div>
    </AuthLayout>
  );
};

export default RegisterPage;
