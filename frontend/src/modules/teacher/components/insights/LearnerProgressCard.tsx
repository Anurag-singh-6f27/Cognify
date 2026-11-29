import { Users } from "lucide-react";

import SectionCard from "../../../../shared/components/ui/SectionCard";
import SkeletonBlock from "../../../../shared/components/ui/SkeletonBlock";
import { DonutChart } from "../../../../shared/components/charts";
import { COMPLETION_BUCKETS, completionDistribution, type StudentInsight } from "../../utils/insights";

/** Colour for each bucket, in the same order as COMPLETION_BUCKETS. */
const BUCKET_COLORS = ["#94a3b8", "#38bdf8", "#06b6d4", "#6366f1", "#7c3aed", "#10b981"];

interface Props {
  students: StudentInsight[];
  loading: boolean;
}

/** How far along students are overall, as a donut. */
export default function LearnerProgressCard({ students, loading }: Props) {
  const counts = completionDistribution(students);

  return (
    <SectionCard title="Learner Progress" subtitle="Students by overall completion" className="h-full">
      {loading ? (
        <SkeletonBlock className="mx-auto h-44 w-44 !rounded-full" />
      ) : students.length === 0 ? (
        <div className="cg-text-3 flex flex-col items-center gap-3 py-8 text-center text-sm">
          <Users size={28} />
          No students enrolled yet.
        </div>
      ) : (
        <DonutChart
          centerValue={students.length}
          centerLabel={students.length === 1 ? "learner" : "learners"}
          segments={COMPLETION_BUCKETS.map((label, i) => ({
            label,
            value: counts[i],
            color: BUCKET_COLORS[i],
          }))}
        />
      )}
    </SectionCard>
  );
}
