import { useEffect, useRef, useState } from "react";

import { getCourseRosters, peekCourseAnalytics } from "../services/analytics.service";
import { getTeacherCourses, peekTeacherCourses } from "../services/courseManagement.service";
import type { TeacherCourse } from "../types";
import type { RosterMap } from "../utils/insights";

/**
 * Loads the teacher's courses and every course's student roster. The rosters come from ONE
 * request (GET /api/analytics/rosters) however many courses the teacher has. Courses arrive
 * first so pages can render them while the roster numbers are still loading.
 *
 * Pass `enabled: false` to postpone loading (e.g. until a dropdown is opened).
 */
export function useTeacherInsights(enabled = true) {
  // Last known data (from the in-memory cache) so a page revisit renders instantly
  // while a fresh copy loads in the background.
  const [initial] = useState(() => {
    const list = peekTeacherCourses<TeacherCourse[]>();
    const map: RosterMap = {};
    let complete = Boolean(list);

    list?.forEach((course) => {
      const roster = peekCourseAnalytics(course.id);
      if (roster) map[course.id] = roster;
      else complete = false;
    });

    return { list, map, complete };
  });

  const [courses, setCourses] = useState<TeacherCourse[]>(initial.list ?? []);
  const [rosters, setRosters] = useState<RosterMap>(initial.map);
  const [coursesLoading, setCoursesLoading] = useState(!initial.list);
  const [rostersLoading, setRostersLoading] = useState(!initial.complete);
  const [error, setError] = useState<string | null>(null);
  const [failedCourses, setFailedCourses] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (!enabled || started.current) return;
    started.current = true;

    let active = true;

    (async () => {
      try {
        // Both calls start together; the rosters call needs nothing from the course list.
        const coursesRequest = getTeacherCourses();
        const rostersRequest = getCourseRosters();
        rostersRequest.catch(() => {}); // handled below; avoids an unhandled rejection if courses fail first

        const list: TeacherCourse[] = await coursesRequest;
        if (!active) return;

        setCourses(list);
        setCoursesLoading(false);

        const map: RosterMap = {};
        let failed = 0;
        try {
          const { courses: groups } = await rostersRequest;
          if (!active) return;

          const byId = new Map(groups.map((g) => [g.courseId, g.roster] as const));
          // A course without an entry has no students yet, not a failure.
          list.forEach((course) => {
            map[course.id] = byId.get(course.id) ?? [];
          });
        } catch (rosterError) {
          console.error(rosterError);
          if (!active) return;
          // One request means all or nothing: report every course as unavailable.
          failed = list.length;
        }

        setRosters(map);
        setFailedCourses(failed);
        setRostersLoading(false);
      } catch (err) {
        console.error(err);
        if (!active) return;
        setError("Couldn't load your courses. Please try again.");
        setCoursesLoading(false);
        setRostersLoading(false);
      }
    })();

    return () => {
      active = false;
      // Allow a fresh load if the component is remounted (e.g. React StrictMode).
      started.current = false;
    };
  }, [enabled]);

  return {
    courses,
    rosters,
    coursesLoading,
    rostersLoading,
    loading: coursesLoading || rostersLoading,
    error,
    /** Number of courses whose analytics couldn't be loaded. */
    failedCourses,
  };
}
