import { CheckCircle2, PlayCircle, Activity } from "lucide-react";
import { useNavigate } from "react-router-dom";

import SectionCard from "../../../../shared/components/ui/SectionCard";
import SkeletonBlock from "../../../../shared/components/ui/SkeletonBlock";
import { timeAgo } from "../../../../shared/utils/timeAgo";
import type { ActivityEvent } from "../../utils/insights";
import ActivityItem from "./ActivityItem";

interface Props {
  events: ActivityEvent[];
  loading?: boolean;
}

/** Latest student activity, taken from each student's last-accessed time. */
export default function RecentActivity({ events, loading = false }: Props) {
  const navigate = useNavigate();

  return (
    <SectionCard
      title="Recent Activity"
      subtitle="What your students did most recently"
      className="h-full"
    >
      {loading ? (
        <div className="space-y-3">
          <SkeletonBlock className="h-[72px]" />
          <SkeletonBlock className="h-[72px]" />
          <SkeletonBlock className="h-[72px]" />
        </div>
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <Activity size={30} className="text-cyan-500" />
          <p className="cg-text-2 text-sm">
            No student activity yet. It will show up here once learners start watching.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {events.map((event) => (
            <ActivityItem
              key={event.id}
              icon={
                event.kind === "completed" ? (
                  <CheckCircle2 size={18} />
                ) : (
                  <PlayCircle size={18} />
                )
              }
              title={event.studentName}
              description={
                event.kind === "completed"
                  ? `Completed ${event.courseTitle}`
                  : `Watching ${event.courseTitle} · ${Math.round(event.completion)}% complete`
              }
              time={timeAgo(event.at)}
              onClick={() =>
                navigate(`/teacher/course/${event.courseId}/student/${event.studentId}`)
              }
            />
          ))}
        </div>
      )}
    </SectionCard>
  );
}
