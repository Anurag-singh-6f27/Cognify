/// <reference types="vite/client" />

export interface ThumbnailOption {
  /** file name, e.g. "react.jpg" - this is what gets saved */
  key: string;
  /** readable label, e.g. "React" */
  name: string;
  /** URL to put in <img src> */
  url: string;
}

const files = import.meta.glob<string>("../../assets/thumbnails/*.{png,jpg,jpeg,webp,avif,svg}", {
  eager: true,
  query: "?url",
  import: "default",
});

const prettify = (file: string) =>
  file
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

export const THUMBNAILS: ThumbnailOption[] = Object.entries(files)
  .map(([path, url]) => {
    const key = path.split("/").pop() as string;
    return { key, name: prettify(key), url };
  })
  .sort((a, b) => a.key.localeCompare(b.key, undefined, { numeric: true }));

const byKey = new Map(THUMBNAILS.map((t) => [t.key, t]));

/** URL for a saved file name, or undefined if that image no longer exists. */
export const getThumbnailUrl = (key?: string | null): string | undefined =>
  key ? byKey.get(key)?.url : undefined;

/* ------------------------------ per-course storage ------------------------------ */

const storageKey = (courseId: number | string) => `cognify:course-thumb:${courseId}`;

export function saveCourseThumbnail(courseId: number | string, key: string | null) {
  try {
    if (key) localStorage.setItem(storageKey(courseId), key);
    else localStorage.removeItem(storageKey(courseId));
  } catch {
    /* storage unavailable - ignore */
  }
}

export function getCourseThumbnailKey(courseId: number | string): string | null {
  try {
    return localStorage.getItem(storageKey(courseId));
  } catch {
    return null;
  }
}

/** The chosen thumbnail URL for a course, or undefined when none was chosen. */
export const getCourseThumbnail = (courseId: number | string): string | undefined =>
  getThumbnailUrl(getCourseThumbnailKey(courseId));

/*
 * LATER, when the backend gets a `thumbnail` column on Course (a String holding the
 * file name): send `thumbnail` in createCourse(), and in the cards use
 *   getThumbnailUrl(course.thumbnail) ?? getCourseThumbnail(course.id)
 * Then every student sees it, not just this browser.
 */