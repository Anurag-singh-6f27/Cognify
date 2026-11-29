import type { StudentCourse, StudentCourseProgress } from "../types";

export type CourseState = "not-started" | "in-progress" | "completed";

/** Where a course stands, from its completion percentage. */
export function courseState(percent: number): CourseState {
  if (percent >= 100) return "completed";
  if (percent > 0) return "in-progress";
  return "not-started";
}

export interface ProgressSummary {
  enrolled: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  /** Average completion, rounded, 0 - 100. */
  avgCompletion: number;
  /** seconds */
  totalWatchTime: number;
}

/** Headline numbers for the student's Progress page and profile card. */
export function summarizeProgress(
  rows: Pick<StudentCourseProgress, "progressPercentage" | "totalWatchTime">[]
): ProgressSummary {
  const enrolled = rows.length;
  const states = rows.map((r) => courseState(r.progressPercentage ?? 0));

  return {
    enrolled,
    completed: states.filter((s) => s === "completed").length,
    inProgress: states.filter((s) => s === "in-progress").length,
    notStarted: states.filter((s) => s === "not-started").length,
    avgCompletion: enrolled
      ? Math.round(rows.reduce((sum, r) => sum + (r.progressPercentage ?? 0), 0) / enrolled)
      : 0,
    totalWatchTime: rows.reduce((sum, r) => sum + (r.totalWatchTime ?? 0), 0),
  };
}

/** One course with its progress, from whichever sources are available. */
export interface CourseItem {
  id: number;
  title: string;
  image: string;
  /** 0 - 100 */
  percent: number;
  /** lessons finished */
  done: number;
  total: number;
  /** seconds */
  watch: number;
}

/**
 * Combines the course list (every enrolled course) with the progress rows (only courses
 * the student has started). The course list wins; progress adds lesson counts and watch time.
 * If the course list is unavailable, the progress rows are used on their own.
 */
export function mergeCourses(
  courses: StudentCourse[],
  progress: StudentCourseProgress[]
): CourseItem[] {
  const byId = new Map<number, StudentCourseProgress>(
    progress.map((p) => [p.courseId, p] as const)
  );

  if (courses.length > 0) {
    return courses.map((c) => {
      const p = byId.get(c.id);
      const total = p?.totalVideos ?? c.totalVideos;
      const pct = p ? p.progressPercentage : c.progress;
      return {
        id: c.id,
        title: c.title,
        image: c.image,
        percent: pct,
        done: p ? p.completedVideos : Math.round((pct / 100) * total),
        total,
        watch: p?.totalWatchTime ?? 0,
      };
    });
  }

  return progress.map((p) => ({
    id: p.courseId,
    title: p.courseTitle,
    image: "",
    percent: p.progressPercentage,
    done: p.completedVideos,
    total: p.totalVideos,
    watch: p.totalWatchTime,
  }));
}
