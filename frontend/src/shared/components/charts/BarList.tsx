export interface BarListItem {
  id: string | number;
  label: string;
  /** Value on a 0..max scale (default 0-100). */
  value: number;
  /** Text shown on the right, e.g. "72%". Defaults to the rounded value. */
  display?: string;
  /** Small grey text under the label. */
  hint?: string;
  onClick?: () => void;
}

interface BarListProps {
  items: BarListItem[];
  max?: number;
  className?: string;
}

/** Horizontal progress bars - a ranked list such as "completion by course". */
export default function BarList({ items, max = 100, className = "" }: BarListProps) {
  return (
    <ul className={`space-y-4 ${className}`}>
      {items.map((item, i) => {
        const pct = Math.min(100, Math.max(0, (item.value / (max || 1)) * 100));

        const content = (
          <>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span className="cg-text truncate text-sm font-medium">{item.label}</span>
              <span className="cg-text-2 shrink-0 text-sm font-semibold tabular-nums">
                {item.display ?? `${Math.round(item.value)}`}
              </span>
            </div>

            <div
              className="cg-track h-2.5 w-full overflow-hidden rounded-full"
              role="progressbar"
              aria-label={item.label}
              aria-valuemin={0}
              aria-valuemax={max}
              aria-valuenow={Math.round(item.value)}
            >
              <div
                className="cg-gradient cg-bar-x h-full rounded-full"
                style={{ width: `${pct}%`, animationDelay: `${i * 70}ms` }}
              />
            </div>

            {item.hint && <p className="cg-text-3 mt-1 text-xs">{item.hint}</p>}
          </>
        );

        return (
          <li key={item.id}>
            {item.onClick ? (
              <button
                type="button"
                onClick={item.onClick}
                className="cg-focus block w-full rounded-lg text-left"
              >
                {content}
              </button>
            ) : (
              <div>{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
