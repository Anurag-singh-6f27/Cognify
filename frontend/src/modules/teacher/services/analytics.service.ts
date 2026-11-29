/**
 * Teacher API calls for student monitoring / analytics.
 *
 * The server computes every number, flag and threshold; this file only fetches and caches.
 * Timestamps arrive as ISO-8601 UTC strings with a Z suffix.
 */
import API from "../../../shared/services/api";
import { cached, currentGeneration, peek, seed, teacherKeys } from "./cache";

/* ------------------------------------------------------------------ */
/* Shared types                                                        */
/* ------------------------------------------------------------------ */

/** Engagement flags computed on the server. Shown as "review", never as an accusation. */
export type EngagementFlag =
  | "NOT_STARTED"
  | "STALLED"
  | "LOW_COMPLETION"
  | "SKIP_HEAVY"
  | "UNUSUAL_ACTIVITY";

export type CourseStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
export type VideoStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

export interface WatchSegment {
  start: number;
  end: number;
}

/* ------------------------------------------------------------------ */
/* Roster: one row per student enrolled in a course                    */
/* ------------------------------------------------------------------ */

export interface CourseRosterEntry {
  studentId: number;
  studentName: string;
  studentEmail: string;
  videosCompleted: number;
  totalVideos: number;
  completionPercentage: number;
  totalWatchTimeSeconds: number;
  lastAccessed: string | null;
  // Added by the new backend. Optional so older cached data and mocks still type-check.
  videosStarted?: number;
  status?: CourseStatus;
  uniqueWatchSeconds?: number;
  enrolledAt?: string | null;
  anomalyCount?: number;
  flags?: EngagementFlag[];
}

export const getCourseAnalytics = (
  courseId: number,
  force = false
): Promise<CourseRosterEntry[]> =>
  cached(
    teacherKeys.roster(courseId),
    async () => {
      const res = await API.get(`/api/analytics/courses/${courseId}`);
      return res.data;
    },
    force
  );

/** Last known roster (even if stale) or `undefined`. */
export const peekCourseAnalytics = (courseId: number) =>
  peek<CourseRosterEntry[]>(teacherKeys.roster(courseId));

export interface CourseRosterGroup {
  courseId: number;
  title: string;
  totalVideos: number;
  roster: CourseRosterEntry[];
}

export interface CourseRosters {
  courses: CourseRosterGroup[];
}

/**
 * Every course the teacher owns, with its roster, in ONE request. Each roster is also
 * written into the per-course cache key so the course Analytics tab gets an instant hit.
 */
export const getCourseRosters = (force = false): Promise<CourseRosters> =>
  cached(
    teacherKeys.rostersAll,
    async () => {
      const startedAt = currentGeneration();
      const res = await API.get<CourseRosters>("/api/analytics/rosters");
      for (const course of res.data.courses ?? []) {
        seed(teacherKeys.roster(course.courseId), course.roster, startedAt);
      }
      return res.data;
    },
    force
  );

/* ------------------------------------------------------------------ */
/* Student drill-down                                                  */
/* ------------------------------------------------------------------ */

export interface VideoAnalytics {
  videoId: number;
  videoTitle: string;
  orderIndex: number;
  videoDurationSeconds: number;
  watchedDurationSeconds: number;
  completionPercentage: number;
  lastPositionSeconds: number;
  playCount: number;
  pauseCount: number;
  seekCount: number;
  completed: boolean;
  watchedSegments: WatchSegment[];
  skippedSegments: WatchSegment[];
  // additions
  status?: VideoStatus;
  replaySeconds?: number;
  skippedSeconds?: number;
  replaySegments?: WatchSegment[];
  totalWatchSeconds?: number;
  forwardSeekCount?: number;
  backwardSeekCount?: number;
  bufferCount?: number;
  bufferTotalMs?: number;
  anomalyCount?: number;
  firstWatchedAt?: string | null;
  completedAt?: string | null;
}

export interface StudentCourseAnalytics {
  studentId: number;
  studentName: string;
  studentEmail: string;
  courseId: number;
  courseTitle: string;
  videosCompleted: number;
  totalVideos: number;
  courseCompletionPercentage: number;
  totalWatchTimeSeconds: number;
  lastAccessed: string | null;
  videos: VideoAnalytics[];
  // additions
  videosStarted?: number;
  status?: CourseStatus;
  uniqueWatchSeconds?: number;
  enrolledAt?: string | null;
  anomalyCount?: number;
  flags?: EngagementFlag[];
}

export const getStudentCourseAnalytics = (
  courseId: number,
  studentId: number,
  force = false
): Promise<StudentCourseAnalytics> =>
  cached(
    teacherKeys.studentAnalytics(courseId, studentId),
    async () => {
      const res = await API.get(
        `/api/analytics/courses/${courseId}/students/${studentId}`
      );
      return res.data;
    },
    force
  );

/* ------------------------------------------------------------------ */
/* Course videos: cohort statistics and the lesson funnel              */
/* ------------------------------------------------------------------ */

export type VideoHint = "DROP_OFF_SPIKE" | "CHECK_DURATION";

export interface StopBucket {
  start: number;
  end: number;
  /** Share of students who started the video and stopped in this bucket (0..1). */
  share: number;
}

export interface VideoCohortStat {
  videoId: number;
  title: string;
  orderIndex: number;
  durationSeconds: number;
  started: number;
  completed: number;
  /** completed / enrolled, 0..100 */
  completionRate: number;
  /** completed / started, 0..100 */
  starterCompletionRate: number;
  /** average completion among students who started, 0..100 */
  avgCompletion: number;
  avgWatchSeconds: number;
  replayRatio: number;
  skipRatio: number;
  seeksPerViewer: number;
  forwardSeeksPerViewer: number;
  backwardSeeksPerViewer: number;
  topStopBucket: StopBucket | null;
  startedDropFromPrevious: number;
  completedDropFromPrevious: number;
  hints: VideoHint[];
}

export interface CourseVideoStats {
  courseId: number;
  enrolled: number;
  videos: VideoCohortStat[];
}

export const getCourseVideoStats = (
  courseId: number,
  force = false
): Promise<CourseVideoStats> =>
  cached(
    teacherKeys.videoStats(courseId),
    async () => {
      const res = await API.get(`/api/analytics/courses/${courseId}/videos`);
      return res.data;
    },
    force
  );

/* ------------------------------------------------------------------ */
/* Heatmap                                                             */
/* ------------------------------------------------------------------ */

export interface HeatBucket {
  start: number;
  end: number;
  /** Shares of students who started the video, 0..1. */
  watched: number;
  replayed: number;
  skipped: number;
  stops: number;
  /** Raw student counts, shown instead of percentages for very small cohorts. */
  watchedCount: number;
  replayedCount: number;
  skippedCount: number;
  stopCount: number;
}

export interface VideoHeatmap {
  videoId: number;
  durationSeconds: number;
  bucketSeconds: number;
  enrolled: number;
  started: number;
  /** false when fewer than 3 students started: show counts, not percentages. */
  reliable: boolean;
  hints: VideoHint[];
  buckets: HeatBucket[];
}

export const getVideoHeatmap = (
  videoId: number,
  force = false
): Promise<VideoHeatmap> =>
  cached(
    teacherKeys.heatmap(videoId),
    async () => {
      const res = await API.get(`/api/analytics/videos/${videoId}/heatmap`);
      return res.data;
    },
    force
  );

/* ------------------------------------------------------------------ */
/* Event timeline                                                      */
/* ------------------------------------------------------------------ */

export type TimelineEventType = "PLAY" | "PAUSE" | "SEEK" | "BUFFER" | "ENDED";

export interface TimelineEvent {
  type: TimelineEventType | string;
  positionSec: number;
  /** SEEK only: where playback was just before the jump. */
  fromSec: number | null;
  at: string;
}

export interface StudentVideoTimeline {
  courseId: number;
  studentId: number;
  videoId: number;
  events: TimelineEvent[];
  /** true when more than the cap of events exist and only the first ones are listed. */
  truncated: boolean;
  retentionDays: number;
  retentionNote: string;
}

export const getStudentVideoTimeline = (
  courseId: number,
  studentId: number,
  videoId: number,
  force = false
): Promise<StudentVideoTimeline> =>
  cached(
    teacherKeys.timeline(courseId, studentId, videoId),
    async () => {
      const res = await API.get(
        `/api/analytics/courses/${courseId}/students/${studentId}/videos/${videoId}/timeline`
      );
      return res.data;
    },
    force
  );
