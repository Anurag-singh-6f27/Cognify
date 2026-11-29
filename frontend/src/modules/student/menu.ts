import { LayoutDashboard, BookOpen, BarChart2, ClipboardList, CalendarDays } from "lucide-react";

import type { NavItem } from "../../shared/layouts/navigation";

/** Main navigation for the student role (top navbar). */
export const studentMenu: NavItem[] = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
  },
  {
    title: "My Courses",
    icon: BookOpen,
    path: "/courses",
    // The lesson player lives at /course/:id
    activePrefixes: ["/course/"],
  },
  {
    title: "Progress",
    icon: BarChart2,
    path: "/progress",
  },
  {
    title: "Assignments",
    icon: ClipboardList,
    path: "/assignments",
  },
  {
    title: "Study Planner",
    icon: CalendarDays,
    path: "/study-planner",
  },
];
