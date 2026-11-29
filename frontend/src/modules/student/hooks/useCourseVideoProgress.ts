import { useCallback, useEffect, useState } from "react";

import { getCourseProgress } from "../tracking/trackingApi";
import type { VideoSnapshot } from "../tracking/types";

/**
 * Holds the latest server snapshot for every lesson of a course. Loaded once with a
 * single request (GET /progress/course/{id}); after that every tracking response is
 * merged in with applySnapshot(), so checkboxes and bars update without refetching.
 */
export function useCourseVideoProgress(courseId: number) {
  const [snapshots, setSnapshots] = useState<Record<number, VideoSnapshot>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    getCourseProgress(courseId)
      .then((course) => {
        if (cancelled) return;
        const byVideo: Record<number, VideoSnapshot> = {};
        for (const snapshot of course.videos) byVideo[snapshot.videoId] = snapshot;
        setSnapshots(byVideo);
      })
      .catch((err) => {
        // not fatal: lessons just start from the beginning with empty progress
        console.error("Failed to load course progress", err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [courseId]);

  const applySnapshot = useCallback((snapshot: VideoSnapshot) => {
    setSnapshots((prev) => ({ ...prev, [snapshot.videoId]: snapshot }));
  }, []);

  return { snapshots, loading, applySnapshot };
}
