/** "2:05" or "1:02:05". Unlike formatDuration, zero is "0:00" (a video starts there). */
export function mmss(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
}

/** 0.623 -> "62%" */
export const pct = (share: number) => `${Math.round((share || 0) * 100)}%`;
