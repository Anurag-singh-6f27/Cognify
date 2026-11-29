import {
  BookOpen,
  Users,
  GraduationCap,
  Clock,
} from "lucide-react";

import StatCard from "../../../../shared/components/ui/StatCard";
import { formatWatchTime } from "../../../../shared/utils/formatDuration";

export interface DashboardStatsData {
  totalCourses: number;
  totalStudents: number;
  avgCompletion: number;
  totalWatchTime: number;
}

/** Optional extra detail lines, derived from the student rosters once they load. */
export interface DashboardStatsExtras {
  totalVideos?: number;
  activeLearners?: number;
  avgWatchSecondsPerStudent?: number;
}

interface DashboardStatsProps {
  stats: DashboardStatsData;
  extras?: DashboardStatsExtras;
}

export default function DashboardStats({
  stats,
  extras,
}: DashboardStatsProps) {
  const completion = Number(stats.avgCompletion) || 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
      <StatCard
        title="Total Courses"
        value={stats.totalCourses}
        accent="purple"
        icon={<BookOpen size={22} />}
        subtitle={
          extras?.totalVideos !== undefined
            ? `${extras.totalVideos} video${extras.totalVideos === 1 ? "" : "s"} published`
            : undefined
        }
      />

      <StatCard
        title="Enrolled Students"
        value={stats.totalStudents}
        accent="cyan"
        icon={<Users size={22} />}
        subtitle={
          extras?.activeLearners !== undefined
            ? `${extras.activeLearners} active this week`
            : undefined
        }
      />

      <StatCard
        title="Course Completion"
        value={`${completion.toFixed(1)}%`}
        accent="emerald"
        icon={<GraduationCap size={22} />}
        footer={
          <div
            className="cg-track h-1.5 w-full overflow-hidden rounded-full"
            role="progressbar"
            aria-label="Average course completion"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(completion)}
          >
            <div
              className="cg-gradient cg-bar-x h-full rounded-full"
              style={{ width: `${Math.min(100, Math.max(0, completion))}%` }}
            />
          </div>
        }
      />

      <StatCard
        title="Total Watch Time"
        value={formatWatchTime(stats.totalWatchTime)}
        accent="brand"
        icon={<Clock size={22} />}
        subtitle={
          extras?.avgWatchSecondsPerStudent !== undefined && extras.avgWatchSecondsPerStudent > 0
            ? `${formatWatchTime(extras.avgWatchSecondsPerStudent)} per student`
            : undefined
        }
      />
    </div>
  );
}
