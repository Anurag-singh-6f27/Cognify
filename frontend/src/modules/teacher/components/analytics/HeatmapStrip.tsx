import type { CSSProperties } from "react";

import type { HeatBucket, VideoHeatmap } from "../../services/analytics.service";
import { mmss, pct } from "../../utils/format";

/**
 * Layers differ by PATTERN as well as colour: solid = watched, diagonal stripes = replayed,
 * dots = skipped, amber bars = where students stopped.
 */
const LAYERS: {
  key: "watched" | "replayed" | "skipped" | "stops";
  label: string;
  style: CSSProperties;
}[] = [
  { key: "watched", label: "Watched", style: { background: "linear-gradient(90deg,#10b981,#06b6d4)" } },
  {
    key: "replayed",
    label: "Replayed",
    style: { background: "repeating-linear-gradient(45deg,#a78bfa 0 3px,transparent 3px 6px)" },
  },
  {
    key: "skipped",
    label: "Skipped",
    style: { background: "radial-gradient(#94a3b8 1.3px,transparent 1.5px) 0 0 / 4px 4px" },
  },
  { key: "stops", label: "Stopped here", style: { background: "#f59e0b" } },
];

const COUNT_KEY = {
  watched: "watchedCount",
  replayed: "replayedCount",
  skipped: "skippedCount",
  stops: "stopCount",
} as const;

/** Text for one bucket, used as the hover tooltip and the accessible label. */
export function bucketTooltip(b: HeatBucket, heatmap: Pick<VideoHeatmap, "reliable" | "started">): string {
  const range = `${mmss(b.start)} to ${mmss(b.end)}`;

  if (!heatmap.reliable) {
    // Too few viewers for percentages: say how many of how many.
    const n = heatmap.started;
    return (
      `${range}, ${b.watchedCount} of ${n} watched, ${b.replayedCount} replayed, ` +
      `${b.skippedCount} skipped, ${b.stopCount} stopped here`
    );
  }
  return (
    `${range}, ${pct(b.watched)} watched, ${pct(b.replayed)} replayed, ` +
    `${pct(b.skipped)} skipped, ${pct(b.stops)} stopped here`
  );
}

interface Props {
  heatmap: VideoHeatmap;
}

/** The lesson's timeline as four stacked layers, one cell per time bucket. */
export default function HeatmapStrip({ heatmap }: Props) {
  const { buckets, durationSeconds, started, reliable } = heatmap;

  if (!durationSeconds || buckets.length === 0) {
    return (
      <p className="cg-text-2 text-sm">
        This video has no usable duration, so a timeline can't be drawn. Check its length in the course
        settings.
      </p>
    );
  }

  if (started === 0) {
    return <p className="cg-text-2 text-sm">Nobody has started this video yet.</p>;
  }

  // The three buckets where the most students stopped (ignore empty ones).
  const topStops = [...buckets]
    .filter((b) => b.stopCount > 0)
    .sort((a, b) => b.stopCount - a.stopCount || a.start - b.start)
    .slice(0, 3);

  return (
    <div>
      {!reliable && (
        <p className="mb-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-500">
          Only {started} {started === 1 ? "student has" : "students have"} started this video, so counts are
          shown instead of percentages.
        </p>
      )}

      <div
        role="group"
        aria-label={`Watch activity across the video, from ${mmss(0)} to ${mmss(durationSeconds)}`}
        className="space-y-1"
      >
        {LAYERS.map((layer) => (
          <div key={layer.key} className="flex items-center gap-3">
            <span className="cg-text-3 w-24 shrink-0 text-xs">{layer.label}</span>

            <div className="cg-track flex h-4 min-w-0 flex-1 overflow-hidden rounded">
              {buckets.map((b) => {
                const share = b[layer.key];
                const count = b[COUNT_KEY[layer.key]];
                const tip = bucketTooltip(b, heatmap);
                return (
                  <div
                    key={b.start}
                    title={tip}
                    aria-label={tip}
                    className="relative h-full flex-1"
                    style={{ minWidth: 1 }}
                  >
                    {count > 0 && (
                      <div
                        className="absolute inset-0"
                        // Empty buckets stay empty; any non-zero bucket is visible.
                        style={{ ...layer.style, opacity: Math.max(0.25, share) }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        <div className="flex items-center gap-3">
          <span className="w-24 shrink-0" />
          <div className="cg-text-3 flex flex-1 justify-between text-[11px] tabular-nums">
            <span>{mmss(0)}</span>
            <span>{mmss(durationSeconds / 2)}</span>
            <span>{mmss(durationSeconds)}</span>
          </div>
        </div>
      </div>

      {topStops.length > 0 && (
        <div className="mt-4">
          <h4 className="cg-text text-sm font-semibold">Stopped here</h4>
          <ul className="cg-text-2 mt-1 space-y-0.5 text-sm">
            {topStops.map((b) => (
              <li key={b.start}>
                {mmss(b.start)} to {mmss(b.end)}:{" "}
                {reliable ? `${pct(b.stops)} of students who started` : `${b.stopCount} of ${started}`}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
