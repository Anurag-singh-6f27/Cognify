import { THEME_STORAGE_KEY } from "../theme/storage";

/** Keys that survive logout / expired sessions (not tied to a login). */
const KEEP_PREFIXES = ["cognify:course-thumb:"];

/**
 * Wipes the logged-in session (token, role, name ...) from localStorage -
 * like localStorage.clear() - but keeps the user's theme choice and each
 * course's chosen thumbnail, so logging out or an expired token doesn't reset them.
 */
export function clearSession() {
  const keep: [string, string][] = [];

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;

      if (key === THEME_STORAGE_KEY || KEEP_PREFIXES.some((p) => key.startsWith(p))) {
        const value = localStorage.getItem(key);
        if (value !== null) keep.push([key, value]);
      }
    }
  } catch {
    /* ignore */
  }

  localStorage.clear();

  for (const [key, value] of keep) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* ignore */
    }
  }
}

/* ------------------------------------------------------------------ */
/* Reading the logged-in session                                       */
/* ------------------------------------------------------------------ */

export type Role = "STUDENT" | "TEACHER";

export interface AuthSession {
  /** True when both a token and a valid role are stored. */
  isAuthenticated: boolean;
  role: Role | null;
  name: string | null;
  /** Where this user's dashboard lives. */
  home: string;
}

/** First page of each portal. */
export function roleHome(role: Role | null | undefined): string {
  return role === "TEACHER" ? "/teacher/dashboard" : "/courses";
}

/** Reads the session that loginUser() / completeOAuthLogin() store in localStorage. */
export function readSession(): AuthSession {
  let token: string | null = null;
  let rawRole: string | null = null;
  let name: string | null = null;

  try {
    token = localStorage.getItem("token");
    rawRole = localStorage.getItem("role");
    name = localStorage.getItem("name");
  } catch {
    /* storage unavailable */
  }

  const role: Role | null =
    rawRole === "TEACHER" || rawRole === "STUDENT" ? rawRole : null;

  return {
    isAuthenticated: Boolean(token && role),
    role,
    name,
    home: roleHome(role),
  };
}

const STUDENT_PAGES = ["/courses", "/progress", "/assignments", "/study-planner"];

/**
 * After signing in, return the user to the page they originally asked for - but only
 * if that page belongs to their portal. Anything else falls back to their dashboard.
 */
export function safeRedirect(from: unknown, role: Role): string {
  if (typeof from !== "string" || !from.startsWith("/") || from.startsWith("//")) {
    return roleHome(role);
  }

  const path = from.split(/[?#]/)[0];

  const allowed =
    role === "TEACHER"
      ? path.startsWith("/teacher/")
      : STUDENT_PAGES.includes(path) || path.startsWith("/course/");

  return allowed ? from : roleHome(role);
}