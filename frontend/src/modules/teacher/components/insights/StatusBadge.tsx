import type { ActivityStatus } from "../../utils/insights";

const STYLES: Record<ActivityStatus, { label: string; cls: string; dot: string }> = {
  active:   { label: "Active",   cls: "bg-emerald-500/10 text-emerald-500", dot: "bg-emerald-500" },
  idle:     { label: "Idle",     cls: "bg-amber-500/10 text-amber-500",     dot: "bg-amber-500" },
  inactive: { label: "Inactive", cls: "bg-rose-500/10 text-rose-500",       dot: "bg-rose-500" },
};

/** Small pill showing how recently a student was active. */
export default function StatusBadge({ status }: { status: ActivityStatus }) {
  const s = STYLES[status];

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${s.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  );
}
