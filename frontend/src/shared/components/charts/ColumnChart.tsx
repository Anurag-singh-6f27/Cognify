export interface ColumnItem {
  label: string;
  value: number;
}

interface ColumnChartProps {
  items: ColumnItem[];
  height?: number;
}

/** Simple vertical bars, e.g. "when did learners last visit". */
export default function ColumnChart({ items, height = 160 }: ColumnChartProps) {
  const max = Math.max(1, ...items.map((i) => i.value));

  return (
    <div
      className="grid items-end gap-3"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      role="img"
      aria-label={items.map((i) => `${i.label}: ${i.value}`).join(", ")}
    >
      {items.map((item, i) => (
        <div key={item.label} className="flex flex-col items-center gap-2">
          <span className="cg-text-2 text-xs font-semibold tabular-nums">{item.value}</span>

          <div className="flex w-full items-end justify-center" style={{ height }}>
            <div
              className="cg-gradient cg-bar-y w-full max-w-[44px] rounded-t-xl"
              style={{
                height: `${Math.max((item.value / max) * 100, item.value > 0 ? 4 : 1.5)}%`,
                opacity: item.value > 0 ? 1 : 0.25,
                animationDelay: `${i * 70}ms`,
              }}
            />
          </div>

          <span className="cg-text-3 text-center text-[11px] leading-tight">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
