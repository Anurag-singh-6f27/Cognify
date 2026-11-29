import { useId } from "react";
import {
  Eye,
  FastForward,
  Layers,
  Pause,
  Play,
  Repeat,
  Rewind,
  SkipForward,
  Timer,
  type LucideIcon,
} from "lucide-react";

import { formatWatchTime } from "../../../../shared/utils/formatDuration";
import type { VideoSnapshot } from "../../tracking/types";

interface Props {
  snapshot?: VideoSnapshot;
  /** lesson length, seconds */
  duration: number;
  isCompleted: boolean;
  lessonCount: number;
  completedCount: number;
  totalDuration: number;
  coursePercent: number;
}

const clampPct = (n: number) => Math.min(100, Math.max(0, Number.isFinite(n) ? n : 0));

/** 4500 -> "1h 15m", 600 -> "10m" */
const formatTotal = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${Math.max(m, seconds > 0 ? 1 : 0)}m`;
};

/* ------------------------------------------------------------------ */
/* Visual stats for one lesson                                         */
/* ------------------------------------------------------------------ */

export default function LessonStats({
  snapshot,
  duration,
  isCompleted,
  lessonCount,
  completedCount,
  totalDuration,
  coursePercent,
}: Props) {
  const completion = clampPct(snapshot?.completionPercentage ?? 0);
  const watched = snapshot?.uniqueWatchSeconds ?? 0;
  const replayed = snapshot?.replaySeconds ?? 0;
  const skipped = snapshot?.skippedSeconds ?? 0;

  const of = (s: number) => (duration > 0 ? clampPct((s / duration) * 100) : 0);

  return (
    <div className="space-y-6">
      {/* Hero: completion ring + the three time metrics */}
      <div className="grid gap-6 md:grid-cols-[auto_minmax(0,1fr)] md:items-center">
        <div className="flex items-center gap-5">
          <Ring value={completion} done={isCompleted} />
          <div>
            <p className="cg-text text-base font-bold">
              {isCompleted ? "Lesson completed" : completion > 0 ? "In progress" : "Not started"}
            </p>
            <p className="cg-text-3 mt-1 max-w-[16rem] text-xs leading-relaxed">
              Completes once about 90% has been watched. Skipping ahead does not count.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <Metric
            icon={Eye}
            tone="cyan"
            label="Watched"
            value={formatWatchTime(watched)}
            pct={of(watched)}
            hint={`${Math.round(of(watched))}% of lesson`}
          />
          <Metric
            icon={Repeat}
            tone="amber"
            label="Replayed"
            value={formatWatchTime(replayed)}
            pct={of(replayed)}
            hint={replayed > 0 ? `${Math.round(of(replayed))}% of lesson` : "None yet"}
          />
          <Metric
            icon={SkipForward}
            tone="rose"
            label="Skipped"
            value={formatWatchTime(skipped)}
            pct={of(skipped)}
            hint={skipped > 0 ? `${Math.round(of(skipped))}% of lesson` : "None"}
          />
        </div>
      </div>

      {/* Timeline of what was watched / replayed / skipped */}
      <Timeline snapshot={snapshot} duration={duration} />

      {/* Activity counters */}
      <div>
        <h3 className="cg-text text-sm font-bold">Playback activity</h3>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Counter icon={Play} label="Plays" value={snapshot?.playCount ?? 0} />
          <Counter icon={Pause} label="Pauses" value={snapshot?.pauseCount ?? 0} />
          <Counter icon={FastForward} label="Jumped ahead" value={snapshot?.forwardSeekCount ?? 0} />
          <Counter icon={Rewind} label="Jumped back" value={snapshot?.backwardSeekCount ?? 0} />
          <Counter icon={Timer} label="Total played" value={formatWatchTime(snapshot?.totalWatchSeconds ?? 0)} />
          <Counter icon={Layers} label="Buffering" value={snapshot?.bufferCount ?? 0} />
        </div>
      </div>

      {/* Course context */}
      <div className="cg-surface-2 rounded-2xl p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="cg-text text-sm font-bold">Course progress</h3>
          <span className="cg-text text-sm font-bold">{coursePercent}%</span>
        </div>

        <div className="cg-track mt-3 h-2 overflow-hidden rounded-full">
          <div
            className="cg-gradient h-full rounded-full transition-all duration-500"
            style={{ width: `${clampPct(coursePercent)}%` }}
          />
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-4">
          <Fact label="Lessons" value={String(lessonCount)} />
          <Fact label="Completed" value={`${completedCount}/${lessonCount}`} />
          <Fact label="Total length" value={formatTotal(totalDuration)} />
        </dl>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* pieces                                                              */
/* ------------------------------------------------------------------ */

function Ring({ value, done }: { value: number; done: boolean }) {
  const gid = useId();
  const size = 120;
  const stroke = 11;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${Math.round(value)} percent of this lesson watched`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="55%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--cg-track)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={done ? "#10b981" : `url(#${gid})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
          style={{ transition: "stroke-dashoffset 600ms ease" }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="cg-text text-3xl font-bold leading-none">{Math.round(value)}%</span>
        <span className="cg-text-3 mt-1 text-xs">this lesson</span>
      </div>
    </div>
  );
}

const TONES = {
  cyan: { text: "text-cyan-500", bg: "bg-cyan-500/12", bar: "bg-cyan-500" },
  amber: { text: "text-amber-500", bg: "bg-amber-500/12", bar: "bg-amber-500" },
  rose: { text: "text-rose-500", bg: "bg-rose-500/12", bar: "bg-rose-500" },
} as const;

function Metric({
  icon: Icon,
  tone,
  label,
  value,
  pct,
  hint,
}: {
  icon: LucideIcon;
  tone: keyof typeof TONES;
  label: string;
  value: string;
  pct: number;
  hint: string;
}) {
  const t = TONES[tone];
  return (
    <div className="cg-surface-2 rounded-2xl p-4">
      <div className="flex items-center gap-2">
        <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${t.bg} ${t.text}`}>
          <Icon size={16} />
        </span>
        <span className="cg-text-2 text-sm font-medium">{label}</span>
      </div>
      <p className="cg-text mt-3 text-2xl font-bold">{value}</p>
      <div className="cg-track mt-2 h-1.5 overflow-hidden rounded-full">
        <div
          className={`h-full rounded-full ${t.bar} transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="cg-text-3 mt-1.5 text-xs">{hint}</p>
    </div>
  );
}

function Counter({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: number | string;
}) {
  return (
    <div className="cg-border flex items-center gap-3 rounded-xl px-3 py-2.5">
      <Icon size={16} className="cg-text-3 shrink-0" />
      <div className="min-w-0">
        <p className="cg-text text-base font-bold leading-tight">{value}</p>
        <p className="cg-text-3 truncate text-xs">{label}</p>
      </div>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dd className="cg-text text-xl font-bold">{value}</dd>
      <dt className="cg-text-3 mt-0.5 text-xs">{label}</dt>
    </div>
  );
}

function Timeline({ snapshot, duration }: { snapshot?: VideoSnapshot; duration: number }) {
  if (!duration || duration <= 0) return null;

  const pos = (s: number) => clampPct((s / duration) * 100);
  const box = (seg: { start: number; end: number }) => ({
    left: `${pos(seg.start)}%`,
    width: `${Math.max(0.6, pos(seg.end) - pos(seg.start))}%`,
  });

  const watched = snapshot?.watchedSegments ?? [];
  const replay = snapshot?.replaySegments ?? [];
  const skipped = snapshot?.skippedSegments ?? [];

  return (
    <div>
      <h3 className="cg-text text-sm font-bold">Where you watched</h3>

      <div
        role="img"
        aria-label="Timeline of watched, replayed and skipped parts of this lesson"
        className="cg-surface-2 relative mt-3 h-8 overflow-hidden rounded-lg"
      >
        {skipped.map((s) => (
          <div
            key={`s-${s.start}-${s.end}`}
            className="absolute top-0 h-full bg-rose-500/35"
            style={box(s)}
          />
        ))}
        {watched.map((s) => (
          <div
            key={`w-${s.start}-${s.end}`}
            className="cg-gradient absolute top-0 h-full"
            style={box(s)}
          />
        ))}
        {replay.map((s) => (
          <div
            key={`r-${s.start}-${s.end}`}
            className="absolute bottom-0 h-1.5 bg-amber-400"
            style={box(s)}
          />
        ))}
      </div>

      <div className="cg-text-3 mt-1.5 flex justify-between text-xs">
        <span>0:00</span>
        <span>{formatClock(duration / 2)}</span>
        <span>{formatClock(duration)}</span>
      </div>

      <div className="cg-text-2 mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs">
        <Legend swatch="cg-gradient" label="Watched" />
        <Legend swatch="bg-amber-400" label="Replayed" />
        <Legend swatch="bg-rose-500/35" label="Skipped" />
      </div>
    </div>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className={`h-2.5 w-2.5 rounded-sm ${swatch}`} />
      {label}
    </span>
  );
}

function formatClock(seconds: number) {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
    : `${m}:${String(sec).padStart(2, "0")}`;
}