import { useMemo } from "react";

export type PortalRole = "student" | "teacher";

/** Data shown in the My Profile card. */
export interface ProfileData {
  id: string;
  name: string;
  email: string;
  coursesEnrolled: number;
  completedCourses: number;
  inProgressCourses: number;
  progress: number;
}

/**
 * The email isn't saved separately at login, but the JWT identifies the user by email
 * (the backend looks users up by it), so read it from the token's payload.
 * Returns "" when it can't be found.
 */
function emailFromToken(): string {
  try {
    const part = localStorage.getItem("token")?.split(".")[1];
    if (!part) return "";

    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(bytes));

    const candidate = payload.email ?? payload.sub;
    return typeof candidate === "string" && candidate.includes("@") ? candidate : "";
  } catch {
    return "";
  }
}

/**
 * Name + profile-card data for the logged-in user (read from localStorage,
 * exactly as the sidebar always did). Shared by the sidebar and the top navbar.
 */
export function useUserProfile(role: PortalRole) {
  return useMemo(() => {
    const userName =
      localStorage.getItem("name") ||
      (role === "teacher" ? "Teacher" : "Student");

    const profileData: ProfileData = {
      id:
        role === "teacher"
          ? "TEACHER"
          : localStorage.getItem("studentId") || "STUDENT",

      name: userName,

      email: localStorage.getItem("email") || emailFromToken(),

      coursesEnrolled: 0,

      completedCourses: 0,

      inProgressCourses: 0,

      progress: 0,
    };

    return { userName, profileData };
  }, [role]);
}
