import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Users,
  type LucideIcon,
} from "lucide-react";

import { Link } from "react-router-dom";

import SectionCard from "../../../../shared/components/ui/SectionCard";

interface Action {
  title: string;
  description: string;
  to: string;
  icon: LucideIcon;
  primary?: boolean;
}

const ACTIONS: Action[] = [
  {
    title: "My Courses",
    description: "Manage videos & students",
    to: "/teacher/courses",
    icon: BookOpen,
  },
  {
    title: "Students",
    description: "See who's learning",
    to: "/teacher/students",
    icon: Users,
  },
  {
    title: "View Analytics",
    description: "Track engagement",
    to: "/teacher/analytics",
    icon: BarChart3,
  },
];

export default function QuickActions() {
  return (
    <SectionCard title="Quick Actions" subtitle="Common tasks, one click away" className="h-full">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
        {ACTIONS.map(({ title, description, to, icon: Icon, primary }) => (
          <Link
            key={title}
            to={to}
            className={`cg-focus group flex items-center gap-4 rounded-2xl p-4 transition-all duration-300 hover:-translate-y-0.5 ${
              primary
                ? "cg-gradient cg-on-accent shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40"
                : "cg-surface-2 cg-border hover:shadow-md"
            }`}
          >
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                primary ? "bg-white/20" : "cg-gradient-soft text-cyan-500"
              }`}
            >
              <Icon size={20} />
            </span>

            <span className="min-w-0 flex-1">
              <span className={`block font-semibold ${primary ? "" : "cg-text"}`}>{title}</span>
              <span className={`block truncate text-sm ${primary ? "opacity-90" : "cg-text-3"}`}>
                {description}
              </span>
            </span>

            <ArrowUpRight
              size={18}
              className={`shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                primary ? "" : "cg-text-3"
              }`}
            />
          </Link>
        ))}
      </div>
    </SectionCard>
  );
}
