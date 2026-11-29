import { Moon, Sun } from "lucide-react";

import { useTheme } from "../../../shared/theme/ThemeProvider";

/** Sun/Moon switch for the auth screens (styled by `.auth-icon-btn` in auth.css). */
export default function AuthThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const next = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="auth-icon-btn"
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
    >
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
