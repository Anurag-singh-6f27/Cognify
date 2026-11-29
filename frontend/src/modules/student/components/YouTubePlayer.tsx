import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Loader2, VideoOff, WifiOff } from "lucide-react";

import { formatDuration } from "../../../shared/utils/formatDuration";
import { invalidateStudentData } from "../services/student.service";
import { resetTrackingSession } from "../tracking/trackingSession";
import type { VideoSnapshot } from "../tracking/types";
import { createVideoTracking } from "../tracking/videoTracking";
import { YT_STATE, loadYouTubeApi } from "../tracking/youtubeApi";
import type { YTPlayer } from "../tracking/youtubeApi";

interface Props {
  /** Backend Video.id (NOT the YouTube id). */
  videoId: number;
  youtubeId: string;
  title: string;
  /** Resume point. Only read when the player mounts; give the component a new key per lesson. */
  startSeconds: number;
  /** Start playing as soon as the player is ready. Only read when the player mounts. */
  autoplay: boolean;
  /** Called with the server snapshot after every event (also after unmount, while flushing). */
  onSnapshot: (snapshot: VideoSnapshot) => void;
}

type Phase = "loading" | "ready" | "error";

/**
 * The tracked YouTube player. It reports what the player does; the server decides what
 * counts. Overlays: buffering spinner, error, "Resumed from", offline notice and
 * "Playing in another tab".
 */
export default function YouTubePlayer({
  videoId,
  youtubeId,
  title,
  startSeconds,
  autoplay,
  onSnapshot,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const onSnapshotRef = useRef(onSnapshot);
  const resumeAtRef = useRef(startSeconds); // latest known position, for "Play here instead"
  const completedRef = useRef(false);

  const [attempt, setAttempt] = useState(0);
  const [phase, setPhase] = useState<Phase>("loading");
  const [buffering, setBuffering] = useState(false);
  const [offline, setOffline] = useState(false);
  const [superseded, setSuperseded] = useState(false);
  const [resumedFrom, setResumedFrom] = useState<number | null>(
    startSeconds > 0 ? startSeconds : null
  );

  useEffect(() => {
    onSnapshotRef.current = onSnapshot;
  }, [onSnapshot]);

  // "Resumed from 4:12" fades out after a few seconds
  useEffect(() => {
    if (resumedFrom === null) return;
    const timer = window.setTimeout(() => setResumedFrom(null), 5000);
    return () => window.clearTimeout(timer);
  }, [resumedFrom]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let cancelled = false;
    let player: YTPlayer | null = null;
    let tracking: ReturnType<typeof createVideoTracking> | null = null;

    // The YouTube API replaces the element it is given with an iframe, so give it a
    // throw-away child instead of a node React manages.
    const host = document.createElement("div");
    host.style.width = "100%";
    host.style.height = "100%";
    container.appendChild(host);

    setPhase("loading");
    setBuffering(false);
    setOffline(false);
    setSuperseded(false);

    loadYouTubeApi()
      .then(() => {
        const YT = window.YT;
        if (cancelled || !YT) return;

        player = new YT.Player(host, {
          width: "100%",
          height: "100%",
          videoId: youtubeId,
          playerVars: {
            start: Math.floor(resumeAtRef.current),
            autoplay: autoplay || attempt > 0 ? 1 : 0,
            rel: 0,
            playsinline: 1,
          },
          events: {
            onReady: () => {
              if (cancelled || !player) return;
              const ready = player;

              tracking = createVideoTracking({
                videoId,
                player: ready,
                startAt: resumeAtRef.current,
                onSnapshot: (snapshot) => {
                  resumeAtRef.current = snapshot.lastPositionSeconds;
                  // refresh the dashboard, My Courses and Progress pages the moment a lesson completes
                  if (snapshot.completed && !completedRef.current) invalidateStudentData();
                  completedRef.current = snapshot.completed;
                  onSnapshotRef.current(snapshot);
                },
                onSuperseded: () => {
                  if (cancelled) return;
                  try {
                    ready.pauseVideo();
                  } catch {
                    /* player already gone */
                  }
                  setSuperseded(true);
                },
                onOffline: (value) => {
                  if (!cancelled) setOffline(value);
                },
                // the player closed and its last events are saved: refresh pages that show progress
                onDrained: () => invalidateStudentData(),
              });

              setPhase("ready");
            },
            onStateChange: (event) => {
              if (cancelled) return;
              setBuffering(event.data === YT_STATE.BUFFERING);
              tracking?.onStateChange(event.data);
            },
            onError: () => {
              if (!cancelled) setPhase("error");
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) setPhase("error");
      });

    return () => {
      cancelled = true;
      tracking?.destroy(); // BEFORE the player goes away: credits the last stretch
      try {
        player?.destroy();
      } catch {
        /* already destroyed */
      }
      host.remove();
    };
  }, [videoId, youtubeId, autoplay, attempt]);

  const takeOver = () => {
    resetTrackingSession(videoId); // start a brand-new session in this tab
    setAttempt((n) => n + 1);
  };

  return (
    <div className="relative h-full w-full bg-black" aria-label={title}>
      <div ref={hostRef} className="h-full w-full" />

      {phase === "loading" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Loader2 size={40} className="animate-spin text-white/80" />
        </div>
      )}

      {phase === "ready" && buffering && !superseded && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Loader2 size={44} className="animate-spin text-white/90 drop-shadow-lg" />
        </div>
      )}

      {resumedFrom !== null && phase === "ready" && !superseded && (
        <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-black/70 px-3 py-1.5 text-xs font-semibold text-white">
          Resumed from {formatDuration(resumedFrom)}
        </div>
      )}

      {offline && !superseded && (
        <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-2 rounded-lg bg-amber-500/90 px-3 py-1.5 text-xs font-semibold text-black">
          <WifiOff size={14} />
          Offline - progress isn&apos;t saving
        </div>
      )}

      {superseded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/85 px-6 text-center text-white">
          <AlertTriangle size={36} className="text-amber-400" />
          <p className="text-lg font-semibold">Playing in another tab</p>
          <p className="max-w-sm text-sm text-white/70">
            This lesson is open somewhere else, so progress is only counted there. Close the
            other tab, or play it here instead.
          </p>
          <button
            type="button"
            onClick={takeOver}
            className="cg-focus rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black transition-opacity hover:opacity-90"
          >
            Play here instead
          </button>
        </div>
      )}

      {phase === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black px-6 text-center text-white">
          <VideoOff size={44} className="opacity-70" />
          <p className="opacity-80">This video couldn&apos;t be loaded.</p>
          <button
            type="button"
            onClick={() => setAttempt((n) => n + 1)}
            className="cg-focus rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black transition-opacity hover:opacity-90"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
