import { AnimatePresence, motion } from "framer-motion";
import { useLocation, useOutlet } from "react-router-dom";
import AuthShell from "./AuthShell";

/**
 * Route layout shared by "/login" (Login) and "/register" (Register).
 * Because it stays mounted while the path changes, AuthShell can animate the
 * form column and 3D panel swapping sides, and the 3D canvas is never torn down.
 * Only the form itself cross-fades.
 */
export default function AuthLayout() {
  const location = useLocation();
  const outlet = useOutlet();
  const variant = location.pathname === "/register" ? "register" : "login";

  return (
    <AuthShell variant={variant}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
        >
          {outlet}
        </motion.div>
      </AnimatePresence>
    </AuthShell>
  );
}
