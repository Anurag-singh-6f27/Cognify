import { useNavigate } from "react-router-dom";

import SectionCard from "../../../../shared/components/ui/SectionCard";
import SkeletonBlock from "../../../../shared/components/ui/SkeletonBlock";
import { formatWatchTime } from "../../../../shared/utils/formatDuration";
import type { CourseInsight } from "../../utils/insights";

interface Props {
  courses: CourseInsight[];
  loading: boolean;
}

/** One row per course: students, completion, activity and watch time side by side. */
export default function CourseComparisonTable({ courses, loading }: Props) {
  const navigate = useNavigate();

  return (
    <SectionCard title="Course Comparison" subtitle="How each course is performing" className="h-full">
      {loading ? (
        <SkeletonBlock className="h-40" />
      ) : courses.length === 0 ? (
        <p className="cg-text-2 py-8 text-center text-sm">No courses yet.</p>
      ) : (
        <div className="-mx-1 overflow-x-auto">
          <table className="w-full min-w-[540px] text-sm">
            <thead>
              <tr className="cg-text-3 text-left text-xs uppercase tracking-wide">
                <th className="px-1 pb-3 font-medium">Course</th>
                <th className="px-2 pb-3 text-right font-medium">Students</th>
                <th className="px-2 pb-3 text-right font-medium">Avg. completion</th>
                <th className="px-2 pb-3 text-right font-medium">Active (7d)</th>
                <th className="px-2 pb-3 text-right font-medium">Completed</th>
                <th className="px-1 pb-3 text-right font-medium">Watch time</th>
              </tr>
            </thead>

            <tbody>
              {courses.map((course) => (
                <tr
                  key={course.courseId}
                  onClick={() => navigate(`/teacher/course/${course.courseId}`)}
                  className="cg-border-t cg-hover-surface cursor-pointer transition-colors"
                >
                  <td className="cg-text max-w-[14rem] truncate px-1 py-3 font-medium">{course.title}</td>
                  <td className="cg-text-2 px-2 py-3 text-right tabular-nums">{course.students}</td>
                  <td className="px-2 py-3 text-right">
                    <span className="inline-flex items-center justify-end gap-2">
                      <span className="cg-track hidden h-1.5 w-14 overflow-hidden rounded-full sm:inline-block">
                        <span
                          className="cg-gradient block h-full rounded-full"
                          style={{ width: `${Math.round(course.avgCompletion)}%` }}
                        />
                      </span>
                      <span className="cg-text w-10 font-semibold tabular-nums">
                        {Math.round(course.avgCompletion)}%
                      </span>
                    </span>
                  </td>
                  <td className="cg-text-2 px-2 py-3 text-right tabular-nums">{course.activeCount}</td>
                  <td className="cg-text-2 px-2 py-3 text-right tabular-nums">{course.completedCount}</td>
                  <td className="cg-text-2 px-1 py-3 text-right tabular-nums">
                    {formatWatchTime(course.watchSeconds)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
}
