import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users } from "lucide-react";
import clsx from "clsx";

import PageHeader from "../../../shared/components/ui/PageHeader";
import SearchBar from "../../../shared/components/ui/SearchBar";
import EmptyState from "../../../shared/components/ui/EmptyState";
import LoadingSkeleton from "../../../shared/components/ui/LoadingSkeleton";
import PrimaryButton from "../../../shared/components/ui/PrimaryButton";
import { formatWatchTime } from "../../../shared/utils/formatDuration";
import { timeAgo } from "../../../shared/utils/timeAgo";

import { StatusBadge } from "../components/insights";
import { useTeacherInsights } from "../hooks/useTeacherInsights";
import { buildStudents, type ActivityStatus } from "../utils/insights";

type Filter = "all" | ActivityStatus;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "idle", label: "Idle" },
  { id: "inactive", label: "Inactive" },
];

/** Every student enrolled in any of the teacher's courses, in one place. */
export default function Students() {
  const navigate = useNavigate();
  const { courses, rosters, loading, error, failedCourses } = useTeacherInsights();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const students = useMemo(
    () => buildStudents(courses, rosters).sort((a, b) => a.name.localeCompare(b.name)),
    [courses, rosters]
  );

  const counts = useMemo(
    () => ({
      all: students.length,
      active: students.filter((s) => s.status === "active").length,
      idle: students.filter((s) => s.status === "idle").length,
      inactive: students.filter((s) => s.status === "inactive").length,
    }),
    [students]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();

    return students.filter((s) => {
      if (filter !== "all" && s.status !== filter) return false;
      if (!q) return true;

      return (
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.enrollments.some((e) => e.courseTitle.toLowerCase().includes(q))
      );
    });
  }, [students, search, filter]);

  return (
    <div>
      <PageHeader
        title="Students"
        subtitle={
          loading
            ? "Loading your students..."
            : `${students.length} learner${students.length === 1 ? "" : "s"} across ${courses.length} course${
                courses.length === 1 ? "" : "s"
              }`
        }
      />

      {failedCourses > 0 && !error && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-600"
        >
          Students from {failedCourses} course{failedCourses === 1 ? "" : "s"} couldn't be loaded.
        </div>
      )}

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by name, email or course..."
        />

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by activity">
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

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : error ? (
        <EmptyState
          icon={<Users size={52} />}
          title="Something went wrong"
          description={error}
        />
      ) : students.length === 0 ? (
        <EmptyState
          icon={<Users size={52} />}
          title="No students yet"
          description="Enroll students in one of your courses and they will show up here."
          action={
            <PrimaryButton onClick={() => navigate("/teacher/courses")}>
              Go to My Courses
            </PrimaryButton>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Users size={52} />}
          title="No matching students"
          description="Try a different search or activity filter."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {visible.map((student) => {
            const pct = Math.round(student.avgCompletion);

            return (
              <article key={student.studentId} className="cg-card cg-card-hover p-5">
                <div className="flex items-start gap-3">
                  <span className="cg-gradient cg-on-accent flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-base font-bold shadow-md">
                    {student.name.charAt(0).toUpperCase()}
                  </span>

                  <div className="min-w-0 flex-1">
                    <h3 className="cg-text truncate font-semibold">{student.name}</h3>
                    <p className="cg-text-3 truncate text-sm">{student.email}</p>
                  </div>

                  <StatusBadge status={student.status} />
                </div>

                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="cg-text-3">Overall completion</span>
                    <span className="cg-text font-semibold tabular-nums">{pct}%</span>
                  </div>
                  <div className="cg-track h-2 w-full overflow-hidden rounded-full">
                    <div className="cg-gradient cg-bar-x h-full rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="cg-text-3 text-xs">Watch time</dt>
                    <dd className="cg-text font-semibold">{formatWatchTime(student.watchSeconds)}</dd>
                  </div>
                  <div>
                    <dt className="cg-text-3 text-xs">Last active</dt>
                    <dd className="cg-text font-semibold">{timeAgo(student.lastAccessed)}</dd>
                  </div>
                </dl>

                <div className="cg-border-t mt-4 pt-4">
                  <p className="cg-text-3 mb-2 text-xs font-medium uppercase tracking-wide">
                    Courses ({student.enrollments.length})
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {student.enrollments.map((e) => (
                      <button
                        key={e.courseId}
                        type="button"
                        onClick={() =>
                          navigate(`/teacher/course/${e.courseId}/student/${student.studentId}`)
                        }
                        className="cg-surface-2 cg-border cg-text-2 cg-focus max-w-full truncate rounded-lg px-2.5 py-1.5 text-xs transition-colors hover:brightness-95"
                        title={`${e.courseTitle} · ${Math.round(e.completion)}%`}
                      >
                        {e.courseTitle} · {Math.round(e.completion)}%
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
