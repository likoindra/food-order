
import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";

import { setCredentials } from "../../features/auth/authSlice";

import AuthLayout from "../../components/auth/AuthLayout";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

import {
  authContainerVariants,
  authItemVariants,
} from "../../animations/authAnimations";

import { login } from "../../services/authService";

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const registrationSuccess =
    location.state?.registrationSuccess === true;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFieldErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    if (error) {
      setError("");
    }
  };

  const validateForm = () => {
    const errors = {};

    const email = form.email.trim();

    if (!email) {
      errors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Please enter a valid email address.";
    } else if (email.length > 255) {
      errors.email = "Email must not exceed 255 characters.";
    }

    if (!form.password) {
      errors.password = "Password is required.";
    } else if (form.password.length > 72) {
      errors.password = "Password must not exceed 72 characters.";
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
      const response = await login({
        email: form.email.trim(),
        password: form.password,
      });

      const { user, accessToken } = response.data;

      dispatch(
        setCredentials({
          user,
          accessToken,
        }),
      );

      if (user?.role === "ADMIN") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Login failed. Please try again.",
      );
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
          WELCOME BACK
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
        >
          Sign in to your account
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.14 }}
        >
          Enter your details to continue your food journey.
        </motion.p>
      </div>

      {registrationSuccess && (
        <motion.div
          className="auth-alert"
          role="status"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Account created successfully. You can now sign in.
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            key="login-error"
            className="auth-alert"
            role="alert"
            initial={{ opacity: 0, height: 0, y: -8 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            style={{ overflow: "hidden", marginBottom: 20 }}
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
            id="login-email"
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
            id="login-password"
            name="password"
            label="Password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
            disabled={loading}
            error={fieldErrors.password}
          />
        </motion.div>

        <motion.div variants={authItemVariants}>
          <Button type="submit" loading={loading} disabled={loading} fullWidth>
            Sign In
          </Button>
        </motion.div>
      </motion.form>

      <motion.div
        className="auth-footer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.55, duration: 0.4 }}
      >
        Don't have an account? <Link to="/register">Create an account</Link>
      </motion.div>
    </AuthLayout>
  );
};

export default LoginPage;
