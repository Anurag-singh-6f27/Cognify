import type { Segment } from "../tracking/types";

interface Props {
  segments: Segment[];
  /** Lesson length in seconds. */
  duration: number;
}

/** Thin bar under the player that shades the ranges the student has actually watched. */
export default function WatchedBar({ segments, duration }: Props) {
  if (!duration || duration <= 0) return null;

  const pct = (seconds: number) => Math.min(100, Math.max(0, (seconds / duration) * 100));

  return (
    <div
      role="img"
      aria-label="Watched sections of this lesson"
      className="cg-surface-2 relative mt-2 h-1.5 w-full overflow-hidden rounded-full"
    >
      {segments.map((segment) => (
        <div
          key={`${segment.start}-${segment.end}`}
          className="cg-gradient absolute top-0 h-full"
          style={{
            left: `${pct(segment.start)}%`,
            width: `${Math.max(0.5, pct(segment.end) - pct(segment.start))}%`,
          }}
        />
      ))}
    </div>
  );
}
