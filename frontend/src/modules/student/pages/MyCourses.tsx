import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen } from "lucide-react";
import clsx from "clsx";

import {
  getStudentCourses,
  onStudentDataInvalidated,
  peekStudentCache,
} from "../services/student.service";

import PageHeader from "../../../shared/components/ui/PageHeader";
import SearchBar from "../../../shared/components/ui/SearchBar";
import EmptyState from "../../../shared/components/ui/EmptyState";
import SkeletonBlock from "../../../shared/components/ui/SkeletonBlock";
import { greeting } from "../../../shared/utils/greeting";
import { getCourseThumbnail } from "../../../shared/utils/courseThumbnails";

import CourseCard from "../components/CourseCard";
import type { StudentCourse } from "../types";
import { courseState, type CourseState } from "../utils/progress";

type Filter = "all" | CourseState;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "in-progress", label: "In progress" },
  { id: "not-started", label: "Not started" },
  { id: "completed", label: "Completed" },
];

/** Turns the API's course rows into what the page needs. */
function formatCourses(data: any): StudentCourse[] {
  if (!Array.isArray(data)) return [];

  return data.map((c: any) => {
    const totalVideos = c.totalVideos ?? 0;
    const progress = c.progress ?? 0;

    return {
      id: c.id,
      title: c.title,
      description: c.description,
      progress,
      // Use the API's own "done / total" text when present, otherwise estimate it from progress.
      videos: c.videos ?? `${Math.round((progress / 100) * totalVideos)} / ${totalVideos}`,
      image:
        c.image ||
        getCourseThumbnail(c.id) ||
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600",
      totalVideos,
    };
  });
}

export default function MyCourses() {
  const navigate = useNavigate();

  // Show the last known list instantly if we already loaded it (refreshed in the background).
  const [courses, setCourses] = useState<StudentCourse[]>(() => {
    const cached = peekStudentCache<any[]>("courses");
    return Array.isArray(cached) ? formatCourses(cached) : [];
  });
  const [loading, setLoading] = useState(() => peekStudentCache("courses") === undefined);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const firstName = localStorage.getItem("name")?.split(" ")[0] ?? "there";

  useEffect(() => {
    let active = true;
    const hadCached = peekStudentCache("courses") !== undefined;

    getStudentCourses()
      .then((data) => {
        if (!active) return;
        setCourses(formatCourses(data));
        setError(false);
      })
      .catch((err) => {
        console.error("Failed to load courses", err);
        // Keep the older list on screen if we already had one.
        if (active && !hadCached) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Progress changed on the server (e.g. you just left a lesson): fetch the new numbers.
  useEffect(
    () =>
      onStudentDataInvalidated(() => {
        getStudentCourses(true)
          .then((data) => setCourses(formatCourses(data)))
          .catch((err) => console.error("Failed to refresh courses", err));
      }),
    []
  );

  const counts = useMemo(() => {
    const states = courses.map((c) => courseState(c.progress));
    return {
      all: courses.length,
      "in-progress": states.filter((s) => s === "in-progress").length,
      "not-started": states.filter((s) => s === "not-started").length,
      completed: states.filter((s) => s === "completed").length,
    };
  }, [courses]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();

    return courses.filter((c) => {
      if (filter !== "all" && courseState(c.progress) !== filter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        (c.description ?? "").toLowerCase().includes(q)
      );
    });
  }, [courses, search, filter]);

  return (
    <div>
      <PageHeader
        title="My Courses"
        subtitle={`${greeting()}, ${firstName}. Pick up where you left off.`}
      />

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <SkeletonBlock className="h-80" />
          <SkeletonBlock className="h-80" />
          <SkeletonBlock className="hidden h-80 xl:block" />
        </div>
      ) : error ? (
        <EmptyState
          icon={<BookOpen size={52} />}
          title="Couldn't load your courses"
          description="Something went wrong while loading your courses. Please refresh the page and try again."
        />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={52} />}
          title="No courses yet"
          description="You are not enrolled in any courses. When a teacher enrolls you, your courses will show up here."
        />
      ) : (
        <div className="space-y-6 sm:space-y-8">
          {/* Search + filters */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search your courses..."
            />

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter courses">
              {FILTERS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFilter(id)}
                  aria-pressed={filter === id}
                  className={clsx(
                    "cg-focus rounded-full px-4 py-2 text-sm font-medium transition-all",
                    filter === id
                      ? "cg-gradient cg-on-accent shadow-md shadow-indigo-500/25"
                      : "cg-surface cg-border cg-text-2 cg-hover-surface"
                  )}
                >
                  {label}
                  <span className={clsx("ml-2 text-xs tabular-nums", filter === id ? "opacity-90" : "cg-text-3")}>
                    {counts[id]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Course grid */}
          {visible.length === 0 ? (
            <EmptyState
              icon={<BookOpen size={52} />}
              title="No matching courses"
              description="Try a different search or filter."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onOpen={() => navigate(`/course/${course.id}`)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}