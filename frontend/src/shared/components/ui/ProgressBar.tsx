interface ProgressBarProps {
  /** 0 - 100 */
  value: number;
  /** Accessible name, e.g. the course title. */
  label?: string;
  className?: string;
}

/** Slim gradient progress bar that follows the light/dark theme. */
export default function ProgressBar({ value, label, className = "" }: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));

  return (
    <div
      className={`cg-track h-2.5 w-full overflow-hidden rounded-full ${className}`}
      role="progressbar"
      aria-label={label ?? "Progress"}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
    >
      <div
        className="cg-gradient cg-bar-x h-full rounded-full"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
