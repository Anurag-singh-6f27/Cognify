import { useCallback, useEffect, useState } from "react";

/**
 * Centralised theme logic for the landing page.
 *
 * - `preference` is what the user picked (light | dark | system) and is persisted.
 * - `resolved` is what is actually rendered (light | dark).
 * - The first render already reads localStorage + matchMedia synchronously, so the
 *   landing root mounts with the correct `data-theme` (no flash after React mounts).
 *   `no-flash.snippet.html` covers the short gap *before* React mounts.
 *
 * If the main app later gets its own theme provider, only this file needs to change:
 * point `LANDING_THEME_KEY` at the app's key, or replace the internals with its hook.
 */
export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const LANDING_THEME_KEY = "cognify-theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";
// Mirrors --l-bg in landing.css; used for overscroll/canvas colour behind the page.
const PAGE_BG: Record<ResolvedTheme, string> = { light: "#FBFBFD", dark: "#090D1A" };

const isPreference = (v: unknown): v is ThemePreference =>
  v === "light" || v === "dark" || v === "system";

function readPreference(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(LANDING_THEME_KEY);
    return isPreference(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

const systemPrefersDark = () =>
  typeof window !== "undefined" && window.matchMedia(DARK_QUERY).matches;

const resolve = (p: ThemePreference): ResolvedTheme =>
  p === "system" ? (systemPrefersDark() ? "dark" : "light") : p;

export function useLandingTheme() {
  const [preference, setPreferenceState] = useState<ThemePreference>(readPreference);
  const [resolved, setResolved] = useState<ResolvedTheme>(() => resolve(readPreference()));

  // Re-resolve whenever the preference changes, and follow the OS while on "system".
  useEffect(() => {
    setResolved(resolve(preference));
    if (preference !== "system") return;
    const mql = window.matchMedia(DARK_QUERY);
    const onChange = () => setResolved(mql.matches ? "dark" : "light");
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [preference]);

  // Keep other tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === LANDING_THEME_KEY) setPreferenceState(readPreference());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Paint the browser canvas (overscroll, scrollbars) to match, and restore on leave
  // so the rest of the app is never affected.
  useEffect(() => {
    const root = document.documentElement;
    const prev = { scheme: root.style.colorScheme, bg: root.style.backgroundColor };
    root.style.colorScheme = resolved;
    root.style.backgroundColor = PAGE_BG[resolved];
    return () => {
      root.style.colorScheme = prev.scheme;
      root.style.backgroundColor = prev.bg;
    };
  }, [resolved]);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    try {
      window.localStorage.setItem(LANDING_THEME_KEY, next);
    } catch {
      /* storage unavailable (private mode): the choice still applies for this visit */
    }
  }, []);

  return { preference, resolved, setPreference };
}
