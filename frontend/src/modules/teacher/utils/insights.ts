/**
 * Pure functions that turn the per-course student rosters (from the analytics
 * API) into the numbers shown on the Dashboard, Students and Analytics pages.
 * No React, no network - easy to reason about and to test.
 */
import type { CourseRosterEntry } from "../services/analytics.service";
import { daysSince } from "../../../shared/utils/timeAgo";

export type RosterMap = Record<number, CourseRosterEntry[]>;
export interface CourseRef {
  id: number;
  title: string;
}

/** Active = visited within this many days. */
export const ACTIVE_WITHIN_DAYS = 7;
/** Idle = visited within this many days; anything older (or never) is inactive. */
export const IDLE_WITHIN_DAYS = 14;

export type ActivityStatus = "active" | "idle" | "inactive";

export function statusFromDays(days: number | null): ActivityStatus {
  if (days === null) return "inactive";
  if (days <= ACTIVE_WITHIN_DAYS) return "active";
  if (days <= IDLE_WITHIN_DAYS) return "idle";
  return "inactive";
}

/* ------------------------------------------------------------------ */
/* Students (one entry per person, across all of the teacher's courses) */
/* ------------------------------------------------------------------ */

export interface StudentEnrollment {
  courseId: number;
  courseTitle: string;
  completion: number;
  videosCompleted: number;
  totalVideos: number;
  watchSeconds: number;
  lastAccessed: string | null;
}

export interface StudentInsight {
  studentId: number;
  name: string;
  email: string;
  enrollments: StudentEnrollment[];
  avgCompletion: number;
  watchSeconds: number;
  lastAccessed: string | null;
  daysInactive: number | null;
  status: ActivityStatus;
  completedAll: boolean;
}

function latest(a: string | null, b: string | null): string | null {
  if (!a) return b;
  if (!b) return a;
  return new Date(a).getTime() >= new Date(b).getTime() ? a : b;
}

export function buildStudents(
  courses: CourseRef[],
  rosters: RosterMap,
  now: number = Date.now()
): StudentInsight[] {
  const byId = new Map<number, StudentInsight>();

  for (const course of courses) {
    for (const row of rosters[course.id] ?? []) {
      let student = byId.get(row.studentId);

      if (!student) {
        student = {
          studentId: row.studentId,
          name: row.studentName,
          email: row.studentEmail,
          enrollments: [],
          avgCompletion: 0,
          watchSeconds: 0,
          lastAccessed: null,
          daysInactive: null,
          status: "inactive",
          completedAll: false,
        };
        byId.set(row.studentId, student);
      }

      student.enrollments.push({
        courseId: course.id,
        courseTitle: course.title,
        completion: row.completionPercentage ?? 0,
        videosCompleted: row.videosCompleted ?? 0,
        totalVideos: row.totalVideos ?? 0,
        watchSeconds: row.totalWatchTimeSeconds ?? 0,
        lastAccessed: row.lastAccessed ?? null,
      });
    }
  }

  const students = [...byId.values()];

  for (const s of students) {
    const n = s.enrollments.length || 1;
    s.avgCompletion = s.enrollments.reduce((sum, e) => sum + e.completion, 0) / n;
    s.watchSeconds = s.enrollments.reduce((sum, e) => sum + e.watchSeconds, 0);
    s.lastAccessed = s.enrollments.reduce<string | null>((acc, e) => latest(acc, e.lastAccessed), null);
    s.daysInactive = daysSince(s.lastAccessed, now);
    s.status = statusFromDays(s.daysInactive);
    s.completedAll = s.enrollments.length > 0 && s.enrollments.every((e) => Math.round(e.completion) >= 100);
  }

  return students;
}

/* ------------------------------------------------------------------ */
/* Courses                                                             */
/* ------------------------------------------------------------------ */

export interface CourseInsight {
  courseId: number;
  title: string;
  students: number;
  avgCompletion: number;
  watchSeconds: number;
  completedCount: number;
  activeCount: number;
}

export function buildCourseInsights(
  courses: CourseRef[],
  rosters: RosterMap,
  now: number = Date.now()
): CourseInsight[] {
  return courses.map((course) => {
    const rows = rosters[course.id] ?? [];
    const n = rows.length;

    return {
      courseId: course.id,
      title: course.title,
      students: n,
      avgCompletion: n ? rows.reduce((sum, r) => sum + (r.completionPercentage ?? 0), 0) / n : 0,
      watchSeconds: rows.reduce((sum, r) => sum + (r.totalWatchTimeSeconds ?? 0), 0),
      completedCount: rows.filter((r) => Math.round(r.completionPercentage ?? 0) >= 100).length,
      activeCount: rows.filter((r) => {
        const d = daysSince(r.lastAccessed, now);
        return d !== null && d <= ACTIVE_WITHIN_DAYS;
      }).length,
    };
  });
}

/* ------------------------------------------------------------------ */
/* Summary + distributions                                             */
/* ------------------------------------------------------------------ */

export interface InsightSummary {
  totalStudents: number;
  totalEnrollments: number;
  activeLearners: number;
  activeRate: number;
  needsAttention: number;
  avgCompletion: number;
  completedEnrollments: number;
  totalWatchSeconds: number;
  avgWatchSecondsPerStudent: number;
}

export function buildSummary(students: StudentInsight[]): InsightSummary {
  const total = students.length;
  const enrollments = students.flatMap((s) => s.enrollments);
  const active = students.filter((s) => s.status === "active").length;
  const totalWatch = students.reduce((sum, s) => sum + s.watchSeconds, 0);

  return {
    totalStudents: total,
    totalEnrollments: enrollments.length,
    activeLearners: active,
    activeRate: total ? (active / total) * 100 : 0,
    needsAttention: needsAttention(students).length,
    avgCompletion: enrollments.length
      ? enrollments.reduce((sum, e) => sum + e.completion, 0) / enrollments.length
      : 0,
    completedEnrollments: enrollments.filter((e) => Math.round(e.completion) >= 100).length,
    totalWatchSeconds: totalWatch,
    avgWatchSecondsPerStudent: total ? totalWatch / total : 0,
  };
}

/** Students who haven't visited for 2+ weeks (or never) and haven't finished everything. */
export function needsAttention(students: StudentInsight[]): StudentInsight[] {
  return students
    .filter((s) => s.status === "inactive" && !s.completedAll)
    .sort((a, b) => (b.daysInactive ?? Infinity) - (a.daysInactive ?? Infinity));
}

export function topLearners(students: StudentInsight[], limit = 5): StudentInsight[] {
  return [...students]
    .filter((s) => s.avgCompletion > 0)
    .sort((a, b) => b.avgCompletion - a.avgCompletion || b.watchSeconds - a.watchSeconds)
    .slice(0, limit);
}

export const COMPLETION_BUCKETS = [
  "Not started",
  "1–25%",
  "26–50%",
  "51–75%",
  "76–99%",
  "Completed",
] as const;

/** How many students fall in each overall-completion range (same order as COMPLETION_BUCKETS). */
export function completionDistribution(students: StudentInsight[]): number[] {
  const counts = [0, 0, 0, 0, 0, 0];

  for (const s of students) {
    const pct = Math.round(s.avgCompletion);
    if (pct <= 0) counts[0]++;
    else if (pct <= 25) counts[1]++;
    else if (pct <= 50) counts[2]++;
    else if (pct <= 75) counts[3]++;
    else if (pct < 100) counts[4]++;
    else counts[5]++;
  }

  return counts;
}

export const RECENCY_LABELS = ["Today", "1–3d", "4–7d", "8–14d", "15–30d", "30d+", "Never"] as const;

/** When students were last active, grouped (same order as RECENCY_LABELS). */
export function recencyDistribution(students: StudentInsight[]): number[] {
  const counts = [0, 0, 0, 0, 0, 0, 0];

  for (const s of students) {
    const d = s.daysInactive;
    if (d === null) counts[6]++;
    else if (d < 1) counts[0]++;
    else if (d <= 3) counts[1]++;
    else if (d <= 7) counts[2]++;
    else if (d <= 14) counts[3]++;
    else if (d <= 30) counts[4]++;
    else counts[5]++;
  }

  return counts;
}

/* ------------------------------------------------------------------ */
/* Activity feed                                                       */
/* ------------------------------------------------------------------ */

export interface ActivityEvent {
  id: string;
  studentId: number;
  studentName: string;
  courseId: number;
  courseTitle: string;
  /** ISO timestamp of the student's last visit to the course. */
  at: string;
  completion: number;
  kind: "completed" | "progress";
}

/** Latest student activity across all courses, newest first. */
export function buildActivity(
  courses: CourseRef[],
  rosters: RosterMap,
  limit = 8
): ActivityEvent[] {
  const events: ActivityEvent[] = [];

  for (const course of courses) {
    for (const row of rosters[course.id] ?? []) {
      if (!row.lastAccessed || Number.isNaN(new Date(row.lastAccessed).getTime())) continue;

      const completion = row.completionPercentage ?? 0;
      events.push({
        id: `${course.id}-${row.studentId}`,
        studentId: row.studentId,
        studentName: row.studentName,
        courseId: course.id,
        courseTitle: course.title,
        at: row.lastAccessed,
        completion,
        kind: Math.round(completion) >= 100 ? "completed" : "progress",
      });
    }
  }

  return events
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, limit);
}
