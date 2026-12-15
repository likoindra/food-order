import { motion } from "motion/react";

const AuthFormPanel = ({ children }) => {
  return (
    <section className="auth-form-panel">
      <motion.div
        className="auth-form-content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.55,
          delay: 0.15,
          ease: "easeOut",
        }}
      >
        {children}
      </motion.div>
    </section>
  );
};

export default AuthFormPanel;