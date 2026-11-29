import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { useTheme } from "../../../shared/theme/ThemeProvider";
import { useMediaQuery } from "../../../shared/hooks/useMediaQuery";
import AuthThemeToggle from "./AuthThemeToggle";
import BrandMark from "./BrandMark";
import ShowcasePanel from "./scene/ShowcasePanel";
import "../auth.css";

interface AuthShellProps {
  children: ReactNode;
  /** Which copy / 3D arrangement the showcase uses. "register" also flips the layout. */
  variant?: "login" | "register";
  /** Set false for single-column screens (e.g. the OAuth callback). */
  showcase?: boolean;
}

/**
 * Columns are 5fr (form) / 6fr (showcase). To swap sides we translate each
 * column by the *other* column's width, expressed as a % of its own width:
 *   form     -> +6/5 = 120%
 *   showcase -> -5/6 = -83.3333%
 * Transforms only (no layout thrash) and no stretching of the 3D canvas.
 */
const FORM_SHIFT = "120%";
const SHOWCASE_SHIFT = "-83.3333%";
const SLIDE = { duration: 0.8, ease: [0.76, 0, 0.24, 1] as const };

export default function AuthShell({
  children,
  variant = "login",
  showcase = true,
}: AuthShellProps) {
  const { theme } = useTheme();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  // On phones the showcase is hidden, so there is nothing to swap with.
  const flipped = showcase && isDesktop && variant === "register";

  return (
    <div className="auth-root" data-theme={theme}>
      <div className="auth-layout" data-split={showcase}>
        <motion.section
          className="auth-side"
          initial={false}
          animate={{ x: flipped ? FORM_SHIFT : "0%" }}
          transition={SLIDE}
        >
          <header className="auth-topbar">
            <BrandMark />
            <AuthThemeToggle />
          </header>

          <main className="auth-main">
            <div className="auth-panel">{children}</div>
          </main>

          <footer className="auth-footer">© {new Date().getFullYear()} Cognify</footer>
        </motion.section>

        {showcase && (
          <motion.aside
            className="auth-showcase-wrap"
            data-flipped={flipped}
            initial={false}
            animate={{ x: flipped ? SHOWCASE_SHIFT : "0%" }}
            transition={SLIDE}
          >
            <ShowcasePanel theme={theme} variant={variant} />
          </motion.aside>
        )}
      </div>
    </div>
  );
}
