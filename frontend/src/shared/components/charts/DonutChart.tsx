export interface DonutSegment {
  label: string;
  value: number;
  /** Any CSS colour, e.g. "#7c3aed". */
  color: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  centerValue?: string | number;
  centerLabel?: string;
  size?: number;
  thickness?: number;
}

/** Ring chart with a legend. Pure SVG, no dependencies. */
export default function DonutChart({
  segments,
  centerValue,
  centerLabel,
  size = 168,
  thickness = 18,
}: DonutChartProps) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-center xl:flex-col">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={segments.map((s) => `${s.label}: ${s.value}`).join(", ")}
          className="-rotate-90"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={thickness}
            style={{ stroke: "var(--cg-track)" }}
          />

          {total > 0 &&
            segments.map((s) => {
              if (s.value <= 0) return null;
              const length = (s.value / total) * circumference;
              const gap = segments.filter((x) => x.value > 0).length > 1 ? 2 : 0;
              const el = (
                <circle
                  key={s.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={thickness}
                  strokeDasharray={`${Math.max(length - gap, 0)} ${circumference}`}
                  strokeDashoffset={-offset}
                />
              );
              offset += length;
              return el;
            })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="cg-text text-3xl font-bold tabular-nums">
            {centerValue ?? total}
          </span>
          {centerLabel && <span className="cg-text-3 text-xs">{centerLabel}</span>}
        </div>
      </div>

      <ul className="grid w-full max-w-xs grid-cols-1 gap-2.5">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="cg-text-2 flex items-center gap-2.5">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: s.color }}
                aria-hidden="true"
              />
              {s.label}
            </span>
            <span className="cg-text font-semibold tabular-nums">{s.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
