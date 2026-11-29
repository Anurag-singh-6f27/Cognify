/**
 * Wires one player to the tracker, the ordered event queue and the page-unload flush.
 * Plain TypeScript (no React); YouTubePlayer.tsx creates one of these per mounted player.
 */
import { EventQueue } from "./eventQueue";
import { PlaybackTracker } from "./playbackTracker";
import type { PlayerLike } from "./playbackTracker";
import { classifyError, sendFinalProgress, sendTrackedEvent } from "./trackingApi";
import { loadTrackingSession, saveTrackingSeq } from "./trackingSession";
import type { VideoSnapshot } from "./types";

export interface VideoTrackingOptions {
  /** The backend Video.id (NOT the YouTube id). */
  videoId: number;
  player: PlayerLike;
  /** Where the player was told to start (the resume point). */
  startAt: number;
  onSnapshot: (snapshot: VideoSnapshot) => void;
  /** Another tab owns this lesson now. The caller should pause the player. */
  onSuperseded: () => void;
  onOffline: (offline: boolean) => void;
  /** Everything queued has been delivered (or given up on) after destroy(). */
  onDrained?: () => void;
}

export interface VideoTracking {
  /** Feed every YouTube onStateChange value in here. */
  onStateChange: (state: number) => void;
  /** Call BEFORE destroying the player. Remaining events keep sending in the background. */
  destroy: () => void;
}

export function createVideoTracking(opts: VideoTrackingOptions): VideoTracking {
  const session = loadTrackingSession(opts.videoId);

  const queue = new EventQueue({
    sessionId: session.sessionId,
    startSeq: session.seq,
    send: sendTrackedEvent,
    classify: classifyError,
    onSnapshot: (snapshot) => opts.onSnapshot(snapshot),
    onSuperseded: opts.onSuperseded,
    onOffline: opts.onOffline,
    onSeq: (seq) => saveTrackingSeq(opts.videoId, session.sessionId, seq),
    onDrained: opts.onDrained,
  });

  const tracker = new PlaybackTracker({
    player: opts.player,
    startAt: opts.startAt,
    emit: (event) => queue.enqueue({ videoId: opts.videoId, ...event }),
  });

  // Page closing or tab hidden: checkpoint the position with a keepalive request.
  // Worst case about one heartbeat interval (10 s) is lost.
  const flushNow = () => {
    const position = tracker.playingPosition();
    if (position === null) return;

    const event = queue.buildDirectEvent({
      videoId: opts.videoId,
      eventType: "PROGRESS",
      currentTime: position,
      playbackRate: tracker.currentRate(),
      clientTs: Date.now(),
    });
    if (event) sendFinalProgress(event);
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === "hidden") flushNow();
  };

  window.addEventListener("pagehide", flushNow);
  document.addEventListener("visibilitychange", onVisibilityChange);

  return {
    onStateChange: (state) => tracker.onStateChange(state),
    destroy: () => {
      window.removeEventListener("pagehide", flushNow);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      tracker.destroy(); // emits a final PAUSE if the lesson was still playing
      queue.closeAfterDrain();
    },
  };
}
