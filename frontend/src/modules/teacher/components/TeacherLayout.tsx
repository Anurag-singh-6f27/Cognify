import type { ReactNode } from "react";

import DashboardLayout from "../../../shared/layouts/DashboardLayout";
import { teacherMenu } from "../menu";
import TeacherNotifications from "./TeacherNotifications";

/** Page shell for every teacher route: shared top-navbar layout + teacher navigation. */
export default function TeacherLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardLayout
      role="teacher"
      items={teacherMenu}
      notifications={<TeacherNotifications />}
    >
      {children}
    </DashboardLayout>
  );
}
