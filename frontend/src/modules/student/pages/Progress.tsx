import { useMemo } from "react";
import { BarChart2, BookOpen, CheckCircle2, Clock, GraduationCap } from "lucide-react";

import PageHeader from "../../../shared/components/ui/PageHeader";
import SectionCard from "../../../shared/components/ui/SectionCard";
import StatCard from "../../../shared/components/ui/StatCard";
import EmptyState from "../../../shared/components/ui/EmptyState";
import SkeletonBlock from "../../../shared/components/ui/SkeletonBlock";
import ProgressBar from "../../../shared/components/ui/ProgressBar";
import { BarList, DonutChart } from "../../../shared/components/charts";
import { formatWatchTime } from "../../../shared/utils/formatDuration";

import { useStudentProgress } from "../hooks/useStudentProgress";
import { summarizeProgress } from "../utils/progress";

export default function Progress() {
  const { data, loading, error } = useStudentProgress();

  const summary = useMemo(() => summarizeProgress(data), [data]);

  const maxWatch = Math.max(1, ...data.map((c) => c.totalWatchTime ?? 0));
  const watchRows = [...data]
    .filter((c) => (c.totalWatchTime ?? 0) > 0)
    .sort((a, b) => b.totalWatchTime - a.totalWatchTime)
    .slice(0, 5);

  return (
    <div>
      <PageHeader
        title="My Progress"
        subtitle="Track how you're doing across all of your courses."
      />

      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SkeletonBlock className="h-32" />
            <SkeletonBlock className="h-32" />
            <SkeletonBlock className="h-32" />
            <SkeletonBlock className="h-32" />
          </div>
          <SkeletonBlock className="h-72" />
        </div>
      ) : error ? (
        <EmptyState
          icon={<BarChart2 size={52} />}
          title="Couldn't load your progress"
          description={error}
        />
      ) : (
        <div className="space-y-6 sm:space-y-8">
          {/* Headline numbers */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
            <StatCard
              title="Total Watch Time"
              value={formatWatchTime(summary.totalWatchTime)}
              accent="brand"
              icon={<Clock size={22} />}
            />
            <StatCard
              title="Avg Completion"
              value={`${summary.avgCompletion}%`}
              accent="emerald"
              icon={<GraduationCap size={22} />}
              footer={<ProgressBar value={summary.avgCompletion} label="Average completion" />}
            />
            <StatCard
              title="Enrolled Courses"
              value={summary.enrolled}
              accent="purple"
              icon={<BookOpen size={22} />}
            />
            <StatCard
              title="Completed Courses"
              value={summary.completed}
              accent="cyan"
              icon={<CheckCircle2 size={22} />}
            />
          </div>

          {data.length === 0 ? (
            <EmptyState
              icon={<BarChart2 size={52} />}
              title="No Progress Yet"
              description="Start learning a course to track your progress."
            />
          ) : (
            <div className="grid gap-6 xl:grid-cols-3">
              {/* Per-course details */}
              <div className="xl:col-span-2">
                <SectionCard
                  title="Course Progress Details"
                  subtitle="Completion, lessons finished and time spent in each course"
                  className="h-full"
                >
                  <div className="cg-text-3 cg-border-b hidden grid-cols-[minmax(0,2fr)_minmax(0,3fr)_minmax(0,1fr)_minmax(0,1fr)] gap-6 pb-3 text-xs font-medium uppercase tracking-wide md:grid">
                    <span>Course</span>
                    <span>Progress</span>
                    <span>Videos</span>
                    <span>Watch time</span>
                  </div>

                  <ul>
                    {data.map((course) => {
                      const pct = Math.round(course.progressPercentage ?? 0);

                      return (
                        <li
                          key={course.courseId}
                          className="cg-border-b grid grid-cols-2 items-center gap-x-6 gap-y-3 py-4 last:border-b-0 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_minmax(0,1fr)_minmax(0,1fr)]"
                        >
                          <p className="cg-text col-span-2 truncate font-medium md:col-span-1">
                            {course.courseTitle}
                          </p>

                          <div className="col-span-2 md:col-span-1">
                            <div className="mb-1.5 flex justify-between text-xs">
                              <span className="cg-text-3 md:hidden">Progress</span>
                              <span className="cg-text ml-auto font-semibold tabular-nums">{pct}%</span>
                            </div>
                            <ProgressBar value={pct} label={`${course.courseTitle} progress`} />
                          </div>

                          <div className="cg-text-2 text-sm">
                            <span className="cg-text-3 block text-xs md:hidden">Videos</span>
                            {course.completedVideos} / {course.totalVideos}
                          </div>

                          <div className="cg-text-2 text-sm">
                            <span className="cg-text-3 block text-xs md:hidden">Watch time</span>
                            {formatWatchTime(course.totalWatchTime)}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </SectionCard>
              </div>

              {/* Status + time spent */}
              <div className="space-y-6">
                <SectionCard title="Course Status" subtitle="Where each course stands">
                  <DonutChart
                    centerValue={summary.enrolled}
                    centerLabel={summary.enrolled === 1 ? "course" : "courses"}
                    segments={[
                      { label: "Completed", value: summary.completed, color: "#10b981" },
                      { label: "In progress", value: summary.inProgress, color: "#6366f1" },
                      { label: "Not started", value: summary.notStarted, color: "#94a3b8" },
                    ]}
                  />
                </SectionCard>

                {watchRows.length > 0 && (
                  <SectionCard title="Time Spent" subtitle="Your most-watched courses">
                    <BarList
                      max={maxWatch}
                      items={watchRows.map((c) => ({
                        id: c.courseId,
                        label: c.courseTitle,
                        value: c.totalWatchTime,
                        display: formatWatchTime(c.totalWatchTime),
                      }))}
                    />
                  </SectionCard>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
