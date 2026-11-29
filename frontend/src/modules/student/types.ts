/** A course card on the My Courses page (GET /api/courses/student/v2, normalised). */
export interface StudentCourse {
  id: number;
  title: string;
  description: string;
  /** 0 - 100 */
  progress: number;
  /** e.g. "3 / 10" when the API provides it. */
  videos: string;
  image: string;
  totalVideos: number;
}

/** One row of GET /api/courses/student/progress. */
export interface StudentCourseProgress {
  courseId: number;
  courseTitle: string;
  progressPercentage: number;
  completedVideos: number;
  totalVideos: number;
  /** seconds */
  totalWatchTime: number;
}

/** A lesson in a course (GET /api/courses/{id}/videos). */
export interface CourseVideo {
  id: number;
  title: string;
  /** seconds */
  duration: number;
  youtubeUrl: string;
  /** Pulled from YouTube when the video was added; may be empty. */
  description?: string | null;
  channelTitle?: string | null;
  thumbnailUrl?: string | null;
}