import { useMemo, useState } from "react";
import { CheckCircle2, Clock, GraduationCap, Users } from "lucide-react";

import PageHeader from "../../../shared/components/ui/PageHeader";
import SectionCard from "../../../shared/components/ui/SectionCard";
import StatCard from "../../../shared/components/ui/StatCard";
import SkeletonBlock from "../../../shared/components/ui/SkeletonBlock";
import { ColumnChart } from "../../../shared/components/charts";
import { formatWatchTime } from "../../../shared/utils/formatDuration";

import CourseComparisonTable from "../components/analytics/CourseComparisonTable";
import VideoEngagement from "../components/analytics/VideoEngagement";
import {
  CourseCompletionCard,
  LearnerProgressCard,
  NeedsAttentionCard,
  TopLearnersCard,
} from "../components/insights";
import { useTeacherInsights } from "../hooks/useTeacherInsights";
import {
  RECENCY_LABELS,
  buildCourseInsights,
  buildStudents,
  buildSummary,
  recencyDistribution,
} from "../utils/insights";

/** Engagement across all courses, or drilled into a single course. */
export default function Analytics() {
  const { courses, rosters, loading, error, failedCourses } = useTeacherInsights();
  const [selected, setSelected] = useState<number | "all">("all");

  const scopedCourses = useMemo(
    () => (selected === "all" ? courses : courses.filter((c) => c.id === selected)),
    [courses, selected]
  );

  const students = useMemo(() => buildStudents(scopedCourses, rosters), [scopedCourses, rosters]);
  const summary = useMemo(() => buildSummary(students), [students]);
  const courseInsights = useMemo(() => buildCourseInsights(scopedCourses, rosters), [scopedCourses, rosters]);
  const recency = useMemo(() => recencyDistribution(students), [students]);

  return (
    <div>
      <PageHeader
        title="Analytics"
        subtitle="Understand how students engage with your courses."
        action={
          <label className="flex items-center gap-3">
            <span className="cg-text-2 text-sm font-medium">Course</span>
            <select
              value={selected}
              onChange={(e) =>
                setSelected(e.target.value === "all" ? "all" : Number(e.target.value))
              }
              disabled={courses.length === 0}
              className="cg-input min-w-[12rem] max-w-[16rem] px-4 py-2.5 text-sm"
            >
              <option value="all">All courses</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
          </label>
        }
      />

      <div className="space-y-6 sm:space-y-8">
        {(error || failedCourses > 0) && (
          <div
            role="alert"
            className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-600"
          >
            {error ??
              `Analytics couldn't be loaded for ${failedCourses} course${
                failedCourses === 1 ? "" : "s"
              }, so some numbers may be incomplete.`}
          </div>
        )}

        {/* Headline numbers */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          <StatCard
            title="Avg. Completion"
            value={loading ? "—" : `${summary.avgCompletion.toFixed(1)}%`}
            accent="emerald"
            icon={<GraduationCap size={22} />}
            subtitle="Across all enrollments"
          />
          <StatCard
            title="Active Learners"
            value={loading ? "—" : summary.activeLearners}
            accent="cyan"
            icon={<Users size={22} />}
            subtitle={loading ? undefined : `${Math.round(summary.activeRate)}% of ${summary.totalStudents} students (last 7 days)`}
          />
          <StatCard
            title="Watch Time / Student"
            value={loading ? "—" : formatWatchTime(summary.avgWatchSecondsPerStudent)}
            accent="brand"
            icon={<Clock size={22} />}
            subtitle={loading ? undefined : `${formatWatchTime(summary.totalWatchSeconds)} in total`}
          />
          <StatCard
            title="Completed Courses"
            value={loading ? "—" : summary.completedEnrollments}
            accent="purple"
            icon={<CheckCircle2 size={22} />}
            subtitle={loading ? undefined : `of ${summary.totalEnrollments} enrollments`}
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2">
            {selected === "all" ? (
              <CourseCompletionCard courses={courseInsights} loading={loading} />
            ) : (
              <SectionCard title="Last Active" subtitle="When students last visited" className="h-full">
                {loading ? <SkeletonBlock className="h-48" /> : <ColumnChart items={RECENCY_LABELS.map((label, i) => ({ label, value: recency[i] }))} />}
              </SectionCard>
            )}
          </div>

          <LearnerProgressCard students={students} loading={loading} />
        </div>

        {selected === "all" && (
          <SectionCard
            title="Last Active"
            subtitle="How recently students visited your courses"
          >
            {loading ? (
              <SkeletonBlock className="h-48" />
            ) : (
              <ColumnChart
                items={RECENCY_LABELS.map((label, i) => ({ label, value: recency[i] }))}
              />
            )}
          </SectionCard>
        )}

        <div className="grid gap-6 xl:grid-cols-3">
          <TopLearnersCard students={students} loading={loading} />

          <div className="xl:col-span-2">
            {selected === "all" ? (
              <CourseComparisonTable courses={courseInsights} loading={loading} />
            ) : (
              <VideoEngagement courseId={selected} />
            )}
          </div>
        </div>

        <NeedsAttentionCard students={students} loading={loading} limit={8} />

        {selected === "all" && !loading && courses.length > 0 && (
          <p className="cg-text-3 text-center text-sm">
            Tip: pick a course above to see which videos students skip or drop off at.
          </p>
        )}
      </div>
    </div>
  );
}
