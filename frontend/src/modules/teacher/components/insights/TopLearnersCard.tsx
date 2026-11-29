import { Trophy } from "lucide-react";
import { useNavigate } from "react-router-dom";

import SectionCard from "../../../../shared/components/ui/SectionCard";
import SkeletonBlock from "../../../../shared/components/ui/SkeletonBlock";
import { BarList } from "../../../../shared/components/charts";
import { topLearners, type StudentInsight } from "../../utils/insights";

interface Props {
  students: StudentInsight[];
  loading: boolean;
}

/** The students with the highest overall completion. */
export default function TopLearnersCard({ students, loading }: Props) {
  const navigate = useNavigate();
  const list = topLearners(students, 5);

  return (
    <SectionCard title="Top Learners" subtitle="Highest overall completion" className="h-full">
      {loading ? (
        <div className="space-y-5">
          <SkeletonBlock className="h-8" />
          <SkeletonBlock className="h-8" />
          <SkeletonBlock className="h-8" />
        </div>
      ) : list.length === 0 ? (
        <div className="cg-text-3 flex flex-col items-center gap-3 py-8 text-center text-sm">
          <Trophy size={28} />
          Top learners will appear once students start making progress.
        </div>
      ) : (
        <BarList
          items={list.map((student, i) => {
            // Open the course where this student is furthest along.
            const target = [...student.enrollments].sort((a, b) => b.completion - a.completion)[0];

            return {
              id: student.studentId,
              label: `${i + 1}. ${student.name}`,
              value: student.avgCompletion,
              display: `${Math.round(student.avgCompletion)}%`,
              onClick: () =>
                navigate(`/teacher/course/${target.courseId}/student/${student.studentId}`),
            };
          })}
        />
      )}
    </SectionCard>
  );
}
