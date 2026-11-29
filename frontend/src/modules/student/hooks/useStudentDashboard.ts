import { useCallback, useEffect, useState } from "react";

import {
  getStudentCourses,
  getStudentProgress,
  onStudentDataInvalidated,
  peekStudentCache,
} from "../services/student.service";
import { getCourseThumbnail } from "../../../shared/utils/courseThumbnails";
import type { StudentCourse, StudentCourseProgress } from "../types";

export type LoadStatus = "loading" | "ok" | "error";

const TIMEOUT_MS = 12000;

/** Rejects if the backend takes too long to answer, so the page never hangs. */
function withTimeout<T>(promise: Promise<T>, ms = TIMEOUT_MS): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Request timed out")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

/** Safe number: anything that isn't a finite number becomes `fallback`. */
export const num = (value: unknown, fallback = 0): number => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const percent = (value: unknown) => Math.min(100, Math.max(0, Math.round(num(value))));

/** Accepts `[...]` or `{ data: [...] }`; everything else (null, "", {}) is an empty list. */
const toArray = (res: unknown): any[] => {
  if (Array.isArray(res)) return res;
  const inner = (res as { data?: unknown } | null | undefined)?.data;
  return Array.isArray(inner) ? inner : [];
};

const normalizeCourses = (res: unknown): StudentCourse[] =>
  toArray(res)
    .filter((c) => c && c.id != null)
    .map((c) => {
      const totalVideos = Math.max(0, num(c.totalVideos));
      const progress = percent(c.progress);
      return {
        id: Number(c.id),
        title: String(c.title ?? "Untitled course"),
        description: String(c.description ?? ""),
        progress,
        videos: c.videos ?? `${Math.round((progress / 100) * totalVideos)} / ${totalVideos}`,
        image: c.image || getCourseThumbnail(Number(c.id)) || "",
        totalVideos,
      };
    });

const normalizeProgress = (res: unknown): StudentCourseProgress[] =>
  toArray(res)
    .filter((p) => p && p.courseId != null)
    .map((p) => ({
      courseId: Number(p.courseId),
      courseTitle: String(p.courseTitle ?? "Untitled course"),
      progressPercentage: percent(p.progressPercentage),
      completedVideos: Math.max(0, num(p.completedVideos)),
      totalVideos: Math.max(0, num(p.totalVideos)),
      totalWatchTime: Math.max(0, num(p.totalWatchTime)),
    }));

/**
 * Loads everything the dashboard needs. The two requests are independent:
 * if one fails or hangs, the other still shows. Call `reload()` to retry both.
 *
 * Pass `enabled: false` to postpone loading (e.g. until the profile menu is opened).
 * Cached data (from an earlier visit) is shown instantly and refreshed in the background.
 * If a refresh fails but older data exists, the older data stays on screen.
 */
export function useStudentDashboard(enabled = true) {
  const [courses, setCourses] = useState<StudentCourse[]>(() => {
    const cached = peekStudentCache("courses");
    return cached === undefined ? [] : normalizeCourses(cached);
  });
  const [progress, setProgress] = useState<StudentCourseProgress[]>(() => {
    const cached = peekStudentCache("progress");
    return cached === undefined ? [] : normalizeProgress(cached);
  });
  const [coursesStatus, setCoursesStatus] = useState<LoadStatus>(() =>
    peekStudentCache("courses") === undefined ? "loading" : "ok"
  );
  const [progressStatus, setProgressStatus] = useState<LoadStatus>(() =>
    peekStudentCache("progress") === undefined ? "loading" : "ok"
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;

    let active = true;
    const force = attempt > 0; // "Retry" always asks the server again

    const hadCourses = peekStudentCache("courses") !== undefined;
    const hadProgress = peekStudentCache("progress") !== undefined;
    if (!hadCourses) setCoursesStatus("loading");
    if (!hadProgress) setProgressStatus("loading");

    withTimeout(getStudentCourses(force))
      .then((res) => {
        if (!active) return;
        setCourses(normalizeCourses(res));
        setCoursesStatus("ok");
      })
      .catch((err) => {
        console.error("Dashboard: failed to load courses", err);
        if (!active || hadCourses) return; // keep older data on screen
        setCourses([]);
        setCoursesStatus("error");
      });

    withTimeout(getStudentProgress(force))
      .then((res) => {
        if (!active) return;
        setProgress(normalizeProgress(res));
        setProgressStatus("ok");
      })
      .catch((err) => {
        console.error("Dashboard: failed to load progress", err);
        if (!active || hadProgress) return;
        setProgress([]);
        setProgressStatus("error");
      });

    return () => {
      active = false;
    };
  }, [attempt, enabled]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  // Progress changed on the server (e.g. you just left a lesson): reload with fresh numbers.
  useEffect(() => (enabled ? onStudentDataInvalidated(reload) : undefined), [enabled, reload]);

  return { courses, progress, coursesStatus, progressStatus, reload };
}