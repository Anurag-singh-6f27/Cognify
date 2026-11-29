import { useEffect, useMemo, useState } from "react";
import { CalendarDays } from "lucide-react";

import {
  getTeacherDashboard,
  peekTeacherDashboard,
} from "../services/courseManagement.service";

import PageHeader from "../../../shared/components/ui/PageHeader";
import { greeting } from "../../../shared/utils/greeting";

import {
  DashboardStats,
  RecentCourses,
  QuickActions,
  RecentActivity,
  type DashboardStatsData,
} from "../components/dashboard";

import {
  CourseCompletionCard,
  LearnerProgressCard,
  NeedsAttentionCard,
} from "../components/insights";

import { useTeacherInsights } from "../hooks/useTeacherInsights";
import {
  buildActivity,
  buildCourseInsights,
  buildStudents,
  buildSummary,
} from "../utils/insights";

export default function Dashboard() {

  const teacherName =
    localStorage.getItem("name")?.split(" ")[0] ??
    "Teacher";

  // Courses + each course's student roster (existing analytics endpoints).
  const {
    courses,
    rosters,
    coursesLoading,
    rostersLoading,
    error,
    failedCourses,
  } = useTeacherInsights();

  // The four headline numbers come straight from the dashboard endpoint.
  const [stats, setStats] =
    useState<DashboardStatsData>(
      () =>
        peekTeacherDashboard<DashboardStatsData>() ?? {
          totalCourses: 0,
          totalStudents: 0,
          avgCompletion: 0,
          totalWatchTime: 0,
        }
    );

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const dashboardData = await getTeacherDashboard();
        if (active) setStats(dashboardData);
      } catch (err) {
        console.error(err);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  const students = useMemo(() => buildStudents(courses, rosters), [courses, rosters]);
  const summary = useMemo(() => buildSummary(students), [students]);
  const courseInsights = useMemo(() => buildCourseInsights(courses, rosters), [courses, rosters]);
  const insightsById = useMemo(
    () => Object.fromEntries(courseInsights.map((c) => [c.courseId, c])),
    [courseInsights]
  );
  const activity = useMemo(() => buildActivity(courses, rosters, 6), [courses, rosters]);

  const extras = {
    totalVideos: coursesLoading
      ? undefined
      : courses.reduce((sum, c) => sum + (c.totalVideos || 0), 0),
    activeLearners: rostersLoading ? undefined : summary.activeLearners,
    avgWatchSecondsPerStudent: rostersLoading ? undefined : summary.avgWatchSecondsPerStudent,
  };

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div>
      <PageHeader
        eyebrow={
          <span className="cg-surface cg-border cg-text-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium">
            <CalendarDays size={14} className="text-cyan-500" />
            {today}
          </span>
        }
        title={`${greeting()}, ${teacherName}`}
        subtitle="Here's how your courses and students are doing."
      />

      <div className="space-y-6 sm:space-y-8">
        {(error || failedCourses > 0) && (
          <div
            role="alert"
            className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-600"
          >
            {error ??
              `Student analytics couldn't be loaded for ${failedCourses} course${
                failedCourses === 1 ? "" : "s"
              }, so some numbers below may be incomplete.`}
          </div>
        )}

        <DashboardStats stats={stats} extras={extras} />

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <CourseCompletionCard courses={courseInsights} loading={coursesLoading || rostersLoading} limit={5} />
          </div>

          <LearnerProgressCard students={students} loading={coursesLoading || rostersLoading} />
        </div>

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <RecentCourses
              courses={courses}
              insights={rostersLoading ? undefined : insightsById}
              loading={coursesLoading}
            />
          </div>

          <QuickActions />
        </div>

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <RecentActivity events={activity} loading={coursesLoading || rostersLoading} />
          </div>

          <NeedsAttentionCard students={students} loading={coursesLoading || rostersLoading} />
        </div>
      </div>
    </div>
  );
}
