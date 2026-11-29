import { useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen, PlayCircle, Users } from "lucide-react";

import SectionCard from "../../../../shared/components/ui/SectionCard";
import PrimaryButton from "../../../../shared/components/ui/PrimaryButton";
import LoadingSkeleton from "../../../../shared/components/ui/LoadingSkeleton";
import type { CourseInsight } from "../../utils/insights";

export interface DashboardCourse {
  id: number;
  title: string;
  description: string;
  totalVideos: number;
}

interface Props {
  courses: DashboardCourse[];
  /** Per-course student numbers; filled in once the rosters have loaded. */
  insights?: Record<number, CourseInsight>;
  loading?: boolean;
}

export default function RecentCourses({
  courses,
  insights,
  loading = false,
}: Props) {
  const navigate = useNavigate();

  return (
    <SectionCard
      title="Recent Courses"
      subtitle="Jump back into your latest courses"
      className="h-full"
      action={
        courses.length > 0 ? (
          <button
            type="button"
            onClick={() => navigate("/teacher/courses")}
            className="cg-focus flex items-center gap-1 rounded-lg text-sm font-medium text-cyan-500 transition-opacity hover:opacity-80"
          >
            View all <ArrowRight size={15} />
          </button>
        ) : undefined
      }
    >
      {loading ? (
        <LoadingSkeleton rows={2} />
      ) : courses.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-8 text-center">
          <BookOpen size={32} className="text-cyan-500" />
          <p className="cg-text-2">
            No courses yet. Use “Create Course” in the top bar to get started.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {courses.slice(0, 5).map((course) => {
            const info = insights?.[course.id];

            return (
              <li
                key={course.id}
                className="cg-surface-2 cg-border flex flex-col gap-4 rounded-2xl p-4 transition-colors sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <div className="cg-gradient-soft flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-cyan-500">
                    <BookOpen size={20} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="cg-text truncate font-semibold">
                      {course.title}
                    </h3>

                    <p className="cg-text-2 mt-0.5 truncate text-sm">
                      {course.description}
                    </p>

                    <div className="cg-text-3 mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium">
                      <span className="flex items-center gap-1.5">
                        <PlayCircle size={14} className="text-cyan-500" />
                        {course.totalVideos} Videos
                      </span>

                      {info && (
                        <>
                          <span className="flex items-center gap-1.5">
                            <Users size={14} className="text-indigo-500" />
                            {info.students} Student{info.students === 1 ? "" : "s"}
                          </span>

                          <span className="flex items-center gap-2">
                            <span className="cg-track inline-block h-1.5 w-16 overflow-hidden rounded-full">
                              <span
                                className="cg-gradient block h-full rounded-full"
                                style={{ width: `${Math.round(info.avgCompletion)}%` }}
                              />
                            </span>
                            {Math.round(info.avgCompletion)}%
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <PrimaryButton
                  onClick={() => navigate(`/teacher/course/${course.id}`)}
                  className="shrink-0"
                >
                  Manage
                </PrimaryButton>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
