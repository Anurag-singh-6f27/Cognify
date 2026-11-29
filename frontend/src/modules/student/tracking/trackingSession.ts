/**
 * One tracking session per lesson per browser TAB.
 *
 * The id lives in sessionStorage (private to a tab) so that leaving a lesson and coming
 * back inside the same tab continues the same session. A new id on every mount would be
 * rejected with 409 ("playing in another tab") for 30 seconds after the previous mount
 * last reported. Two real tabs never share an id, so the one-active-session rule still
 * works, and a shared id can never double-count because credit is budgeted per session.
 * The sequence number continues too, otherwise the server would treat the new events as
 * duplicates.
 */

interface StoredSession {
  sessionId: string;
  seq: number;
}

const keyOf = (videoId: number) => `cognify:track:${videoId}`;

const newId = (): string =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

const read = (videoId: number): StoredSession | null => {
  try {
    const raw = sessionStorage.getItem(keyOf(videoId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    if (typeof parsed.sessionId === "string" && typeof parsed.seq === "number") {
      return { sessionId: parsed.sessionId, seq: parsed.seq };
    }
  } catch {
    /* storage unavailable or corrupt: fall through to a fresh session */
  }
  return null;
};

export function loadTrackingSession(videoId: number): StoredSession {
  return read(videoId) ?? { sessionId: newId(), seq: 0 };
}

export function saveTrackingSeq(videoId: number, sessionId: string, seq: number): void {
  try {
    sessionStorage.setItem(keyOf(videoId), JSON.stringify({ sessionId, seq }));
  } catch {
    /* ignore */
  }
}

/** Forget the stored session, so the next mount starts a brand-new one. */
export function resetTrackingSession(videoId: number): void {
  try {
    sessionStorage.removeItem(keyOf(videoId));
  } catch {
    /* ignore */
  }
}
