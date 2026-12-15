import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";

// import api from "../../services/api";

import AuthLayout from "../../components/auth/AuthLayout";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

// const formVariants = {
//   hidden: {},
//   visible: {
//     transition: {
//       staggerChildren: 0.1,
//     },
//   },
// };

// const fieldVariants = {
//   hidden: {
//     opacity: 0,
//     y: 16,
//   },
//   visible: {
//     opacity: 1,
//     y: 0,
//     transition: {
//       duration: 0.4,
//       ease: "easeOut",
//     },
//   },
// };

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

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...payload } = form;

      // await api.post("/auth/register", payload);

      await register(payload);

      navigate("/login", {
        replace: true,
        state: {
          registrationSuccess: true,
        },
      });
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Registration failed. Please try again.",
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
