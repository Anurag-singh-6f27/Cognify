/** Shapes shared by the video-tracking modules. They mirror the backend DTOs. */

export type VideoStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

export interface Segment {
  start: number;
  end: number;
}

/** Server snapshot of one lesson (response of POST/GET /progress/video). All numbers in seconds. */
export interface VideoSnapshot {
  videoId: number;
  status: VideoStatus;
  completed: boolean;
  completionPercentage: number;
  uniqueWatchSeconds: number;
  totalWatchSeconds: number;
  replaySeconds: number;
  skippedSeconds: number;
  lastPositionSeconds: number;
  playCount: number;
  pauseCount: number;
  seekCount: number;
  forwardSeekCount: number;
  backwardSeekCount: number;
  bufferCount: number;
  bufferTotalMs: number;
  watchedSegments: Segment[];
  skippedSegments: Segment[];
  replaySegments: Segment[];
}

/** GET /progress/course/{courseId}. */
export interface CourseProgressSnapshot {
  courseId: number;
  totalVideos: number;
  completedVideos: number;
  averageCompletion: number;
  totalWatchSeconds: number;
  videos: VideoSnapshot[];
}

export type TrackedEventType = "PLAY" | "PAUSE" | "PROGRESS" | "SEEK" | "BUFFER" | "ENDED";

/** Body of POST /progress/video. */
export interface TrackedEvent {
  videoId: number;
  sessionId: string;
  seq: number;
  eventType: TrackedEventType;
  currentTime: number;
  fromTime?: number;
  clientTs: number;
  bufferMs?: number;
  playbackRate?: number;
}

export const emptySnapshot = (videoId: number): VideoSnapshot => ({
  videoId,
  status: "NOT_STARTED",
  completed: false,
  completionPercentage: 0,
  uniqueWatchSeconds: 0,
  totalWatchSeconds: 0,
  replaySeconds: 0,
  skippedSeconds: 0,
  lastPositionSeconds: 0,
  playCount: 0,
  pauseCount: 0,
  seekCount: 0,
  forwardSeekCount: 0,
  backwardSeekCount: 0,
  bufferCount: 0,
  bufferTotalMs: 0,
  watchedSegments: [],
  skippedSegments: [],
  replaySegments: [],
});
