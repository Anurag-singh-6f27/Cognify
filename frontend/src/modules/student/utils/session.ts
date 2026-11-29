import { THEME_STORAGE_KEY } from "../theme/storage";

/**
 * Wipes the logged-in session (token, role, name ...) from localStorage -
 * exactly like localStorage.clear() - but keeps the user's theme choice, so
 * logging out or an expired token doesn't reset light/dark mode.
 */
export function clearSession() {
  let theme: string | null = null;
  try {
    theme = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    /* ignore */
  }

  localStorage.clear();

  if (theme) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      /* ignore */
    }
  }
}
