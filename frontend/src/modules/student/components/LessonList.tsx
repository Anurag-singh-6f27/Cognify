import { PlayCircle } from "lucide-react";
import clsx from "clsx";

import { formatDuration } from "../../../shared/utils/formatDuration";
import type { CourseVideo } from "../types";

interface Props {
  videos: CourseVideo[];
  selectedId?: number;
  onSelect: (video: CourseVideo) => void;
}

/** Numbered list of a course's lessons; the current one is highlighted. */
export default function LessonList({ videos, selectedId, onSelect }: Props) {
  return (
    <ul className="space-y-2.5">
      {videos.map((video, index) => {
        const active = video.id === selectedId;

        return (
          <li key={video.id}>
            <button
              type="button"
              onClick={() => onSelect(video)}
              aria-current={active ? "true" : undefined}
              className={clsx(
                "cg-focus flex w-full items-center gap-3 rounded-2xl p-3.5 text-left transition-all duration-300",
                active
                  ? "cg-gradient cg-on-accent shadow-lg shadow-indigo-500/25"
                  : "cg-surface-2 cg-hover-surface"
              )}
            >
              <span
                className={clsx(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold",
                  active ? "bg-white/20" : "cg-gradient-soft cg-text-2"
                )}
              >
                {active ? <PlayCircle size={18} /> : index + 1}
              </span>

              <span className="min-w-0 flex-1">
                <span className={clsx("block truncate text-sm font-semibold", !active && "cg-text")}>
                  {video.title}
                </span>
                <span className={clsx("block text-xs", active ? "opacity-90" : "cg-text-3")}>
                  {formatDuration(video.duration)}
                </span>
              </span>

            </button>
          </li>
        );
      })}
    </ul>
  );
}
