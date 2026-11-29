import { useEffect, useState } from "react";

import {
  getStudentProgress,
  onStudentDataInvalidated,
  peekStudentCache,
} from "../services/student.service";
import type { StudentCourseProgress } from "../types";

/**
 * Loads the student's per-course progress (existing endpoint, cached by the service).
 * Pass `enabled: false` to postpone the request (e.g. until the profile card is opened).
 * If a previous copy is cached it is shown immediately and refreshed in the background.
 */
export function useStudentProgress(enabled = true) {
  const [data, setData] = useState<StudentCourseProgress[]>(() => {
    const cached = peekStudentCache<unknown>("progress");
    return Array.isArray(cached) ? cached : [];
  });
  const [loading, setLoading] = useState(() => !Array.isArray(peekStudentCache("progress")));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;

    let active = true;
    const hadData = Array.isArray(peekStudentCache("progress"));

    getStudentProgress()
      .then((res) => {
        if (!active) return;
        setData(Array.isArray(res) ? res : []);
        setError(null);
      })
      .catch((err) => {
        console.error(err);
        // Keep showing the older copy rather than replacing it with an error.
        if (active && !hadData) setError("Couldn't load your progress. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [enabled]);

  // Progress changed on the server (e.g. you just left a lesson): fetch the new numbers.
  useEffect(() => {
    if (!enabled) return;
    return onStudentDataInvalidated(() => {
      getStudentProgress(true)
        .then((res) => setData(Array.isArray(res) ? res : []))
        .catch((err) => console.error(err));
    });
  }, [enabled]);

  return { data, loading, error };
}
