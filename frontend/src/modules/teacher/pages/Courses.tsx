import { useMemo, useState } from "react";

import PageHeader from "../../../shared/components/ui/PageHeader";
import LoadingSkeleton from "../../../shared/components/ui/LoadingSkeleton";

import {
  CourseGrid,
  CourseToolbar,
  type CourseSort,
} from "../components/courses";

import { useTeacherInsights } from "../hooks/useTeacherInsights";

export default function TeacherCourses() {
  // Courses + each course's roster. Both come from the in-memory cache when possible,
  // so coming back to this page (or from the Dashboard) shows data instantly.
  const { courses, rosters, coursesLoading, rostersLoading, error } =
    useTeacherInsights();

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<CourseSort>("newest");

  const visibleCourses = useMemo(() => {
    const value = search.trim().toLowerCase();

    const list = courses.filter((c) => c.title.toLowerCase().includes(value));

    // "newest" = highest id first (ids grow over time).
    return [...list].sort((a, b) => {
      switch (sort) {
        case "oldest":
          return a.id - b.id;
        case "title":
          return a.title.localeCompare(b.title);
        case "videos":
          return b.totalVideos - a.totalVideos;
        default:
          return b.id - a.id;
      }
    });
  }, [courses, search, sort]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Courses"
        subtitle={
          coursesLoading
            ? "Create, organize and manage all your learning content."
            : `${courses.length} course${courses.length === 1 ? "" : "s"} · create, organize and manage your learning content.`
        }
      />

      <CourseToolbar
        search={search}
        setSearch={setSearch}
        sort={sort}
        setSort={setSort}
      />

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500"
        >
          {error}
        </div>
      )}

      {coursesLoading ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <CourseGrid
          courses={visibleCourses}
          rosters={rosters}
          statsLoading={rostersLoading}
        />
      )}
    </div>
  );
}
