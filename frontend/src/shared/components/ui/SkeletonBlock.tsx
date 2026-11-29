/** A pulsing placeholder box. Size it with className, e.g. "h-40 w-full". */
export default function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div className={`cg-track animate-pulse rounded-xl ${className}`} aria-hidden="true" />;
}
