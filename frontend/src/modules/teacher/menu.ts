import {
  BarChart3,
  BookOpen,
  LayoutDashboard,
  PlusCircle,
  Users,
} from "lucide-react";

import type { NavItem } from "../../shared/layouts/navigation";

/** Main navigation for the teacher role (top navbar). */
export const teacherMenu: NavItem[] = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    path: "/teacher/dashboard",
  },
  {
    title: "My Courses",
    icon: BookOpen,
    path: "/teacher/courses",
    // Course detail / manage / add-videos pages live under /teacher/course/...
    activePrefixes: ["/teacher/course/"],
  },
  {
    title: "Students",
    icon: Users,
    path: "/teacher/students",
  },
  {
    title: "Analytics",
    icon: BarChart3,
    path: "/teacher/analytics",
  },
  {
    title: "Create Course",
    icon: PlusCircle,
    path: "/teacher/create",
    cta: true,
  },
];
