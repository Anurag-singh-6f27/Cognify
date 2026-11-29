import {
  LayoutDashboard,
  PlayCircle,
  Users,
  BarChart3,
  Settings,
} from "lucide-react";

export type CourseTab =
  | "overview"
  | "videos"
  | "students"
  | "analytics"
  | "settings";

interface CourseTabsProps {
  activeTab: CourseTab;
  onChange: (tab: CourseTab) => void;
}

const tabs = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutDashboard,
  },
  {
    id: "videos",
    label: "Videos",
    icon: PlayCircle,
  },
  {
    id: "students",
    label: "Students",
    icon: Users,
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: BarChart3,
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
  },
] satisfies {
  id: CourseTab;
  label: string;
  icon: React.ElementType;
}[];

export default function CourseTabs({
  activeTab,
  onChange,
}: CourseTabsProps) {
  return (
    <div className="border-b border-slate-800">
      <div className="flex gap-2 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;

          const active =
            activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() =>
                onChange(tab.id)
              }
              className={`
                flex
                items-center
                gap-2
                px-5
                py-4
                rounded-t-xl
                transition-all

                ${
                  active
                    ? "bg-slate-900 text-cyan-400 border-b-2 border-cyan-500"
                    : "text-slate-400 hover:text-white"
                }
              `}
            >
              <Icon size={18} />

              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}