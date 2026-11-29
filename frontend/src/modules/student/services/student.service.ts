/**
 * Student-facing API calls (my courses, progress).
 *
 * Responses are cached in memory so moving between Dashboard, My Courses and Progress
 * doesn't hit the backend every time:
 *  - a response younger than FRESH_MS is reused with no request at all;
 *  - identical requests made at the same moment share ONE network call
 *    (this also removes React StrictMode's double calls in development);
 *  - `peekStudentCache` lets a page show the last known data instantly
 *    while a fresh copy loads in the background.
 *
 * The cache lives in memory only, so a page refresh always starts clean.
 */
import API from "../../../shared/services/api";

/** How long a response counts as fresh. */
const FRESH_MS = 60_000;

type CacheName = "courses" | "progress";

const store = new Map<string, { data: unknown; at: number }>();
const inflight = new Map<string, Promise<unknown>>();

/** Cache entries are tied to the logged-in user so one account never sees another's data. */
const scope = () =>
  ["token", "accessToken", "jwt", "name", "role"]
    .map((k) => {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    })
    .join("|");

const keyOf = (name: CacheName) => `${scope()}::${name}`;

function load<T>(name: CacheName, fetcher: () => Promise<T>, force: boolean): Promise<T> {
  const key = keyOf(name);

  const hit = store.get(key);
  if (!force && hit && Date.now() - hit.at < FRESH_MS) {
    return Promise.resolve(hit.data as T);
  }

  const running = inflight.get(key);
  if (running) return running as Promise<T>;

  const request = fetcher()
    .then((data) => {
      store.set(key, { data, at: Date.now() });
      return data;
    })
    .finally(() => {
      inflight.delete(key);
    });

  inflight.set(key, request);
  return request;
}

/** Last known response (even if stale) or `undefined`. Use it to render instantly. */
export const peekStudentCache = <T = unknown>(name: CacheName): T | undefined =>
  store.get(keyOf(name))?.data as T | undefined;

/** Forget everything. Call after logout. */
export const clearStudentCache = () => {
  store.clear();
  inflight.clear();
};

const invalidationListeners = new Set<() => void>();

/**
 * Call when watching changed progress on the server (a lesson completed, or the player
 * closed and its last events were delivered). Forgets cached data AND tells every mounted
 * page to reload, so a page that already fetched slightly older numbers refreshes itself
 * instead of staying stale until the next visit.
 */
export const invalidateStudentData = () => {
  clearStudentCache();
  invalidationListeners.forEach((listener) => listener());
};

/** Run `listener` whenever student data is invalidated. Returns the unsubscribe function. */
export const onStudentDataInvalidated = (listener: () => void) => {
  invalidationListeners.add(listener);
  return () => {
    invalidationListeners.delete(listener);
  };
};

// 📚 GET STUDENT COURSES (v2 DTO)
export const getStudentCourses = (force = false) =>
  load(
    "courses",
    async () => {
      const res = await API.get("/api/courses/student/v2");
      return res.data;
    },
    force
  );

export const getStudentProgress = (force = false) =>
  load(
    "progress",
    async () => {
      const res = await API.get("/api/courses/student/progress");
      return res.data;
    },
    force
  );
