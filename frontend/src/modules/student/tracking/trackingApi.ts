/**
 * Calls to the tracking endpoints. Goes through the shared axios instance (token header,
 * 401 -> logout) except for the unload flush, which needs fetch with keepalive.
 */
import API, { API_BASE_URL } from "../../../shared/services/api";
import type { ErrorKind } from "./eventQueue";
import type { CourseProgressSnapshot, TrackedEvent, VideoSnapshot } from "./types";

export const sendTrackedEvent = async (event: TrackedEvent): Promise<VideoSnapshot> => {
  const res = await API.post<VideoSnapshot>("/progress/video", event);
  return res.data;
};

export const getVideoSnapshot = async (videoId: number): Promise<VideoSnapshot> => {
  const res = await API.get<VideoSnapshot>(`/progress/video/${videoId}`);
  return res.data;
};

export const getCourseProgress = async (courseId: number): Promise<CourseProgressSnapshot> => {
  const res = await API.get<CourseProgressSnapshot>(`/progress/course/${courseId}`);
  return res.data;
};

/**
 * Decides what the queue does with a failed request:
 *  - no response (offline, timeout), 429, 5xx -> retry later with the SAME seq;
 *  - 409 -> another tab owns this lesson, stop;
 *  - 401 -> the token is gone (axios already logs the user out), stop;
 *  - any other 4xx -> the request itself is wrong, retrying cannot help, drop it.
 */
export function classifyError(error: unknown): ErrorKind {
  const status = (error as { response?: { status?: number } } | null)?.response?.status;

  if (status === undefined) return "retry";
  if (status === 409) return "superseded";
  if (status === 401) return "auth";
  if (status === 429 || status >= 500) return "retry";
  return "drop";
}

/**
 * Last-gasp checkpoint for page close / tab hide. axios cannot do keepalive, fetch can.
 * Fire and forget: if it fails, at most ~10 seconds of heartbeat time is lost.
 */
export function sendFinalProgress(event: TrackedEvent): void {
  let token: string | null = null;
  try {
    token = localStorage.getItem("token");
  } catch {
    /* storage unavailable */
  }
  if (!token) return;

  try {
    void fetch(`${API_BASE_URL}/progress/video`, {
      method: "POST",
      keepalive: true,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(event),
    }).catch(() => undefined);
  } catch {
    /* nothing more we can do while the page is going away */
  }
}
