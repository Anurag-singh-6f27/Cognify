import { CheckCircle2, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

import SectionCard from "../../../../shared/components/ui/SectionCard";
import SkeletonBlock from "../../../../shared/components/ui/SkeletonBlock";
import { needsAttention, type StudentInsight } from "../../utils/insights";

interface Props {
  students: StudentInsight[];
  loading: boolean;
  limit?: number;
}

/** Students who haven't been active for 2+ weeks (or never started). */
export default function NeedsAttentionCard({ students, loading, limit = 5 }: Props) {
  const navigate = useNavigate();
  const list = needsAttention(students);

  return (
    <SectionCard
      title="Needs Attention"
      subtitle="Inactive for 2+ weeks or not started"
      className="h-full"
      action={
        !loading && list.length > 0 ? (
          <span className="rounded-full bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-500">
            {list.length}
          </span>
        ) : undefined
      }
    >
      {loading ? (
        <div className="space-y-3">
          <SkeletonBlock className="h-14" />
          <SkeletonBlock className="h-14" />
          <SkeletonBlock className="h-14" />
        </div>
      ) : list.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <CheckCircle2 size={30} className="text-emerald-500" />
          <p className="cg-text-2 text-sm">Everyone is on track. Nice work!</p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {list.slice(0, limit).map((student) => {
            // Open the course where this student is furthest behind.
            const target = [...student.enrollments].sort((a, b) => a.completion - b.completion)[0];

            return (
              <li key={student.studentId}>
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/teacher/course/${target.courseId}/student/${student.studentId}`)
                  }
                  className="cg-surface-2 cg-focus group flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors hover:brightness-95"
                >
                  <span className="cg-gradient cg-on-accent flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold">
                    {student.name.charAt(0).toUpperCase()}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="cg-text block truncate text-sm font-semibold">{student.name}</span>
                    <span className="cg-text-3 block truncate text-xs">
                      {student.daysInactive === null
                        ? "Hasn't started yet"
                        : `Inactive for ${student.daysInactive} days`}
                      {" · "}
                      {Math.round(student.avgCompletion)}% complete
                    </span>
                  </span>

                  <ChevronRight size={18} className="cg-text-3 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
