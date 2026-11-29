import { formatDuration } from "../../../../shared/utils/formatDuration";
import type { WatchSegment } from "../../services/analytics.service";

interface SegmentBarProps {
  durationSeconds: number;
  watchedSegments: WatchSegment[];
  skippedSegments: WatchSegment[];
  compact?: boolean;
}

export default function SegmentBar({
  durationSeconds,
  watchedSegments,
  skippedSegments,
  compact = false,
}: SegmentBarProps) {
  if (!durationSeconds || durationSeconds <= 0) {
    return <div className="h-3 w-full rounded-full bg-slate-800" />;
  }

  return (
    <div>
      <div
        className={`relative w-full overflow-hidden rounded-full bg-slate-800 ${
          compact ? "h-2.5" : "h-4"
        }`}
      >
        {skippedSegments.map((seg, i) => (
          <div
            key={`skip-${i}`}
            title={`Skipped ${formatDuration(seg.start)}\u2013${formatDuration(seg.end)}`}
            className="absolute top-0 h-full bg-slate-600/60"
            style={{
              left: `${(seg.start / durationSeconds) * 100}%`,
              width: `${((seg.end - seg.start) / durationSeconds) * 100}%`,
            }}
          />
        ))}

        {watchedSegments.map((seg, i) => (
          <div
            key={`watch-${i}`}
            title={`Watched ${formatDuration(seg.start)}\u2013${formatDuration(seg.end)}`}
            className="absolute top-0 h-full bg-gradient-to-r from-emerald-500 to-cyan-400"
            style={{
              left: `${(seg.start / durationSeconds) * 100}%`,
              width: `${((seg.end - seg.start) / durationSeconds) * 100}%`,
            }}
          />
        ))}
      </div>

      {!compact && (
        <div className="mt-1.5 flex items-center gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400" />
            Watched
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-slate-600" />
            Skipped
          </span>
        </div>
      )}
    </div>
  );
}
