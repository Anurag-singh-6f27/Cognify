import { Moon, Sun } from "lucide-react";
import clsx from "clsx";

import { useTheme } from "../theme/ThemeProvider";

/** Light / dark switch. The choice is saved to localStorage by ThemeProvider. */
export default function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
      className={clsx(
        "cg-focus cg-text-2 cg-hover-surface relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors",
        className
      )}
    >
      <Sun
        size={19}
        className={clsx(
          "absolute transition-all duration-300",
          isDark ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"
        )}
      />
      <Moon
        size={19}
        className={clsx(
          "absolute transition-all duration-300",
          isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"
        )}
      />
    </button>
  );
}
