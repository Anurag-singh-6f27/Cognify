import { BookOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";

import SectionCard from "../../../../shared/components/ui/SectionCard";
import SkeletonBlock from "../../../../shared/components/ui/SkeletonBlock";
import { BarList } from "../../../../shared/components/charts";
import type { CourseInsight } from "../../utils/insights";

interface Props {
  courses: CourseInsight[];
  loading: boolean;
  /** Show only the first N courses (best completion first). */
  limit?: number;
}

/** Average completion per course, as ranked bars. */
export default function CourseCompletionCard({ courses, loading, limit }: Props) {
  const navigate = useNavigate();

  const sorted = [...courses].sort((a, b) => b.avgCompletion - a.avgCompletion);
  const shown = limit ? sorted.slice(0, limit) : sorted;

  return (
    <SectionCard
      title="Completion by Course"
      subtitle="Average progress of enrolled students"
      className="h-full"
    >
      {loading ? (
        <div className="space-y-5">
          <SkeletonBlock className="h-8" />
          <SkeletonBlock className="h-8" />
          <SkeletonBlock className="h-8" />
        </div>
      ) : shown.length === 0 ? (
        <div className="cg-text-3 flex flex-col items-center gap-3 py-8 text-center text-sm">
          <BookOpen size={28} />
          Create a course and enroll students to see completion here.
        </div>
      ) : (
        <BarList
          items={shown.map((c) => ({
            id: c.courseId,
            label: c.title,
            value: c.avgCompletion,
            display: `${Math.round(c.avgCompletion)}%`,
            hint:
              c.students === 0
                ? "No students enrolled yet"
                : `${c.students} student${c.students === 1 ? "" : "s"} · ${c.completedCount} completed`,
            onClick: () => navigate(`/teacher/course/${c.courseId}`),
          }))}
        />
      )}
    </SectionCard>
  );
}
