/**
 * In-memory response cache for the teacher API calls (same idea as the student cache):
 *
 *  - a response younger than FRESH_MS is reused with no request at all;
 *  - identical requests made at the same moment share ONE network call
 *    (this also removes React StrictMode's double calls in development);
 *  - `peek` returns the last known data (even if stale) so a page can render instantly
 *    while a fresh copy loads in the background;
 *  - every write (create course, add/delete video, enroll/remove student) calls
 *    `invalidate` so the next read goes back to the server.
 *
 * Entries are tied to the logged-in user, so one account never sees another's data.
 * The cache lives in memory only, so a page refresh always starts clean.
 */

/** How long a response counts as fresh. */
const FRESH_MS = 60_000;

const store = new Map<string, { data: unknown; at: number }>();
const inflight = new Map<string, Promise<unknown>>();

/** Bumped by every invalidate(); a request that started before it is not stored. */
let generation = 0;

const scope = () =>
  ["token", "userId", "role"]
    .map((k) => {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    })
    .join("|");

const SEP = "::";
const fullKey = (key: string) => `${scope()}${SEP}${key}`;

/** Cache keys used by the teacher services. */
export const teacherKeys = {
  courses: "courses",
  dashboard: "dashboard",
  // The trailing "/" keeps invalidate("roster:1/") from also matching course 12.
  roster: (courseId: number) => `roster:${courseId}/`,
  // One request for every course the teacher owns (GET /api/analytics/rosters).
  rostersAll: "roster:all",
  enrolled: (courseId: number) => `enrolled:${courseId}/`,
  videoStats: (courseId: number) => `video-stats:${courseId}/`,
  heatmap: (videoId: number) => `heatmap:${videoId}/`,
  timeline: (courseId: number, studentId: number, videoId: number) =>
    `timeline:${courseId}:${studentId}:${videoId}/`,
  studentAnalytics: (courseId: number, studentId: number) =>
    `student-analytics:${courseId}:${studentId}/`,
};

/** Returns cached data when fresh; otherwise fetches (sharing any request already running). */
export function cached<T>(
  key: string,
  fetcher: () => Promise<T>,
  force = false
): Promise<T> {
  const k = fullKey(key);

  const hit = store.get(k);
  if (!force && hit && Date.now() - hit.at < FRESH_MS) {
    return Promise.resolve(hit.data as T);
  }

  const running = inflight.get(k);
  if (running && !force) return running as Promise<T>;

  const startedAt = generation;

  const request = fetcher()
    .then((data) => {
      // A write happened while this request was running: don't cache possibly-old data.
      if (startedAt === generation) store.set(k, { data, at: Date.now() });
      return data;
    })
    .finally(() => {
      if (inflight.get(k) === request) inflight.delete(k);
    });

  inflight.set(k, request);
  return request;
}

/** Current write counter. Take it before a request and pass it to `seed` afterwards. */
export const currentGeneration = () => generation;

/**
 * Store a value that arrived as part of another response (e.g. every course roster inside
 * the all-courses call) so per-course readers get an instant hit. Skipped when a write
 * happened since `startedAt`, for the same reason `cached` skips it.
 */
export function seed<T>(key: string, data: T, startedAt: number) {
  if (startedAt === generation) store.set(fullKey(key), { data, at: Date.now() });
}

/** Last known response (even if stale) or `undefined`. Use it to render instantly. */
export function peek<T = unknown>(key: string): T | undefined {
  return store.get(fullKey(key))?.data as T | undefined;
}

/**
 * Forget every entry whose key starts with one of the prefixes
 * (e.g. "roster:" drops all rosters, "roster:7/" only course 7).
 */
export function invalidate(...prefixes: string[]) {
  generation++;

  const matches = (k: string) => {
    const key = k.slice(k.indexOf(SEP) + SEP.length);
    return prefixes.some((p) => key.startsWith(p));
  };

  for (const k of [...store.keys()]) if (matches(k)) store.delete(k);
  for (const k of [...inflight.keys()]) if (matches(k)) inflight.delete(k);
}

/** Forget everything. Call after logout. */
export function clearTeacherCache() {
  generation++;
  store.clear();
  inflight.clear();
}
