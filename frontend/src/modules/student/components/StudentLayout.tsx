import { useMemo, useState, type ReactNode } from "react";

import DashboardLayout from "../../../shared/layouts/DashboardLayout";
import { useStudentDashboard } from "../hooks/useStudentDashboard";
import { studentMenu } from "../menu";
import { courseState, mergeCourses } from "../utils/progress";

/**
 * Page shell for every student route: the shared top-navbar layout + student navigation.
 * The profile numbers are loaded only when the profile menu is first opened (and come from
 * the cache if another page already loaded them). They use the same sources as the
 * dashboard, so every page shows the same counts.
 */
export default function StudentLayout({ children }: { children: ReactNode }) {
  const [profileRequested, setProfileRequested] = useState(false);
  const { courses, progress, coursesStatus, progressStatus } =
    useStudentDashboard(profileRequested);

  const profileStats = useMemo(() => {
    if (!profileRequested) return undefined;
    if (coursesStatus === "loading" || progressStatus === "loading") return undefined;

    const items = mergeCourses(courses, progress);
    const states = items.map((i) => courseState(i.percent));

    return {
      coursesEnrolled: items.length,
      completedCourses: states.filter((s) => s === "completed").length,
      inProgressCourses: states.filter((s) => s === "in-progress").length,
      progress: items.length
        ? Math.round(items.reduce((sum, i) => sum + i.percent, 0) / items.length)
        : 0,
    };
  }, [profileRequested, coursesStatus, progressStatus, courses, progress]);

  return (
    <DashboardLayout
      role="student"
      items={studentMenu}
      profileStats={profileStats}
      onProfileOpen={() => setProfileRequested(true)}
    >
      {children}
    </DashboardLayout>
  );
}
