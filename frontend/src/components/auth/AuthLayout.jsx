import { motion } from "motion/react";
import AuthBrandPanel from "./AuthBrandPanel";
import AuthFormPanel from "./AuthFormPanel";
import { MotionConfig } from "motion/react";
import "../../styles/pages/auth.css";

const AuthLayout = ({ children }) => {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className="auth-page"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35 }}
      >
        <AuthBrandPanel />

        <AuthFormPanel>{children}</AuthFormPanel>
      </motion.div>
    </MotionConfig>
  );
};

export default AuthLayout;
