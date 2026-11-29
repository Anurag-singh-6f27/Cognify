import { Check } from "lucide-react";

import type { VideoStatus } from "../tracking/types";

interface Props {
  status?: VideoStatus;
  /** 0 - 100, used for the ring while in progress. */
  percent?: number;
  size?: number;
}

/**
 * Read-only lesson state that replaces the manual checkbox:
 * empty circle = not started, ring with progress = in progress, check = completed.
 * It is driven entirely by the server, so it ticks the moment a response says completed.
 */
export default function LessonStatusIcon({ status = "NOT_STARTED", percent = 0, size = 20 }: Props) {
  if (status === "COMPLETED") {
    return (
      <span
        role="img"
        aria-label="Completed"
        className="flex shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white"
        style={{ width: size, height: size }}
      >
        <Check size={Math.round(size * 0.65)} strokeWidth={3} />
      </span>
    );
  }

  const radius = 8;
  const circumference = 2 * Math.PI * radius;
  const inProgress = status === "IN_PROGRESS";
  const shown = inProgress ? Math.min(100, Math.max(8, percent)) : 0; // always visible once started

  return (
    <span
      role="img"
      aria-label={inProgress ? `In progress, ${Math.round(percent)}%` : "Not started"}
      className="flex shrink-0"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 20 20" width={size} height={size}>
        <circle
          cx="10"
          cy="10"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-slate-500/50"
        />
        {shown > 0 && (
          <circle
            cx="10"
            cy="10"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="text-cyan-500"
            strokeDasharray={`${(shown / 100) * circumference} ${circumference}`}
            transform="rotate(-90 10 10)"
          />
        )}
      </svg>
    </span>
  );
}
