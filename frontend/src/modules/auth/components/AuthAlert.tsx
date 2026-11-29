import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2 } from "lucide-react";

interface AuthAlertProps {
  tone: "error" | "success";
  children: ReactNode;
}

/** Animated inline message. Wrap in <AnimatePresence> so it can exit smoothly. */
export default function AuthAlert({ tone, children }: AuthAlertProps) {
  return (
    <motion.div
      role={tone === "error" ? "alert" : "status"}
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className={`auth-alert auth-alert--${tone}`}
    >
      {tone === "error" ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
      <span>{children}</span>
    </motion.div>
  );
}
