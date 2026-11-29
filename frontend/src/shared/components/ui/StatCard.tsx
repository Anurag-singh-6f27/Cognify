import type { ReactNode } from "react";

export type StatAccent = "brand" | "purple" | "cyan" | "emerald";

const ACCENTS: Record<StatAccent, { icon: string; glow: string }> = {
  brand:   { icon: "linear-gradient(135deg,#7c3aed,#06b6d4)", glow: "rgb(124 58 237 / 0.35)" },
  purple:  { icon: "linear-gradient(135deg,#8b5cf6,#4f46e5)", glow: "rgb(139 92 246 / 0.35)" },
  cyan:    { icon: "linear-gradient(135deg,#06b6d4,#3b82f6)", glow: "rgb(6 182 212 / 0.35)" },
  emerald: { icon: "linear-gradient(135deg,#10b981,#06b6d4)", glow: "rgb(16 185 129 / 0.35)" },
};

interface StatCardProps {
  title: string;

  value: string | number;

  icon?: ReactNode;

  subtitle?: string;

  gradient?: boolean;

  /** Colour of the icon chip and the soft glow behind it. */
  accent?: StatAccent;

  /** Extra content under the value, e.g. a progress bar. */
  footer?: ReactNode;
}

export default function StatCard({
  title,
  value,
  icon,
  subtitle,
  gradient = false,
  accent = "brand",
  footer,
}: StatCardProps) {
  const colors = ACCENTS[accent];

  return (
    <div
      className={`cg-card cg-card-hover relative overflow-hidden p-5 sm:p-6 ${
        gradient ? "cg-gradient-soft" : ""
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full opacity-50 blur-3xl"
        style={{ background: colors.glow }}
      />

      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="cg-text-2 text-sm font-medium">{title}</p>

          <p className="cg-text mt-2 truncate text-3xl font-bold tracking-tight tabular-nums">
            {value}
          </p>

          {subtitle && <p className="cg-text-3 mt-1.5 text-sm">{subtitle}</p>}
        </div>

        {icon && (
          <div
            className="cg-on-accent flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-lg"
            style={{ background: colors.icon }}
          >
            {icon}
          </div>
        )}
      </div>

      {footer && <div className="relative mt-4">{footer}</div>}
    </div>
  );
}
