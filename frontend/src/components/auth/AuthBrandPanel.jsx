import { motion } from "motion/react";

const AuthBrandPanel = () => {
  return (
    <motion.aside
      className="auth-brand-panel"
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.65, ease: "easeOut" }}
    >
      <div className="auth-brand-logo">
        FoodOrder<span>.</span>
      </div>

      <motion.div
        className="auth-brand-content"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.7,
          delay: 0.2,
          ease: "easeOut",
        }}
      >
        <span className="auth-brand-eyebrow">
          YOUR FOOD JOURNEY STARTS HERE
        </span>

        <h2 className="auth-brand-title">
          Good food,
          <br />
          <span>good mood.</span>
        </h2>

        <p className="auth-brand-description">
          Discover your favorite meals and enjoy delicious
          moments delivered right to your doorstep.
        </p>

        <img
          className="auth-brand-image"
          src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1000&q=85"
          alt="Delicious burger served with fresh ingredients"
        />
      </motion.div>

      <div className="auth-brand-footer">
        © {new Date().getFullYear()} FoodOrder. Made for food lovers.
      </div>
    </motion.aside>
  );
};

export default AuthBrandPanel;