import { useState } from "react";
import clsx from "clsx";
import { BarChart3, FileText, StickyNote } from "lucide-react";

import type { VideoSnapshot } from "../../tracking/types";
import type { CourseVideo } from "../../types";

import LessonDescription from "./LessonDescription";
import LessonNotes from "./LessonNotes";
import LessonStats from "./LessonStats";

type Tab = "description" | "stats" | "notes";

const TABS = [
  { key: "description", label: "Description", icon: FileText },
  { key: "stats", label: "Video stats", icon: BarChart3 },
  { key: "notes", label: "Notes", icon: StickyNote },
] as const;

interface Props {
  courseId: number;
  video: CourseVideo;
  snapshot?: VideoSnapshot;
  isCompleted: boolean;
  lessonCount: number;
  completedCount: number;
  totalDuration: number;
  coursePercent: number;
}

/** The three panels under the player: Description | Video stats | Notes. */
export default function LessonTabs({
  courseId,
  video,
  snapshot,
  isCompleted,
  lessonCount,
  completedCount,
  totalDuration,
  coursePercent,
}: Props) {
  const [tab, setTab] = useState<Tab>("description");

  return (
    <div className="cg-card mt-6 overflow-hidden">
      <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-white/10 px-3 pt-2">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`lesson-tab-${key}`}
            aria-selected={tab === key}
            aria-controls={`lesson-panel-${key}`}
            onClick={() => setTab(key)}
            className={clsx(
              "cg-focus -mb-px flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors",
              tab === key
                ? "cg-text border-cyan-500"
                : "cg-text-3 border-transparent hover:text-cyan-500"
            )}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`lesson-panel-${tab}`}
        aria-labelledby={`lesson-tab-${tab}`}
        className="p-5 sm:p-6"
      >
        {tab === "description" && <LessonDescription video={video} />}

        {tab === "stats" && (
          <LessonStats
            snapshot={snapshot}
            duration={video.duration}
            isCompleted={isCompleted}
            lessonCount={lessonCount}
            completedCount={completedCount}
            totalDuration={totalDuration}
            coursePercent={coursePercent}
          />
        )}

        {tab === "notes" && (
          <LessonNotes key={video.id} courseId={courseId} videoId={video.id} title={video.title} />
        )}
      </div>
    </div>
  );
}