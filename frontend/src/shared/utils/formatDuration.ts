export function formatDuration(seconds: number) {
  if (!seconds) return "--";

  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(
      2,
      "0"
    )}:${String(secs).padStart(2, "0")}`;
  }

  return `${mins}:${String(secs).padStart(
    2,
    "0"
  )}`;
}

/** Human-friendly total watch time: "45s", "12m", "3h 20m". */
export function formatWatchTime(seconds: number) {
  const total = Math.max(0, Math.floor(seconds || 0));
  if (total < 60) return `${total}s`;

  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);

  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
}
