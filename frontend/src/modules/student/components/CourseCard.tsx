import { useState } from "react";
import { BookOpen, PlayCircle } from "lucide-react";

import PrimaryButton from "../../../shared/components/ui/PrimaryButton";
import ProgressBar from "../../../shared/components/ui/ProgressBar";
import type { StudentCourse } from "../types";
import { courseState } from "../utils/progress";

const STATE_BADGE = {
  "not-started": { label: "Not started", dot: "bg-slate-300" },
  "in-progress": { label: "In progress", dot: "bg-cyan-400" },
  completed: { label: "Completed", dot: "bg-emerald-400" },
} as const;

const CTA = {
  "not-started": "Start Learning",
  "in-progress": "Continue Learning",
  completed: "Review Course",
} as const;

interface Props {
  course: StudentCourse;
  onOpen: () => void;
}

/** One course on the My Courses page. */
export default function CourseCard({ course, onOpen }: Props) {
  const [imageFailed, setImageFailed] = useState(false);

  const progress = Math.round(course.progress || 0);
  const state = courseState(progress);
  const badge = STATE_BADGE[state];

  return (
    <article className="cg-card cg-card-hover group flex flex-col overflow-hidden">
      {/* Thumbnail */}
      <div className="relative h-44 overflow-hidden sm:h-48">
        {imageFailed ? (
          <div className="cg-gradient cg-on-accent flex h-full w-full items-center justify-center">
            <BookOpen size={44} className="opacity-90" />
          </div>
        ) : (
          <img
            src={course.image}
            alt=""
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}

        <span className="cg-on-accent absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium backdrop-blur">
          <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} aria-hidden="true" />
          {badge.label}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <h2 className="cg-text line-clamp-1 text-lg font-semibold tracking-tight">
          {course.title}
        </h2>

        <p className="cg-text-2 mt-1.5 line-clamp-2 text-sm">
          {course.description}
        </p>

        <div className="mt-4 flex items-center justify-between text-xs">
          <span className="cg-text-3 flex items-center gap-1.5">
            <PlayCircle size={14} className="text-cyan-500" />
            {course.videos} videos
          </span>

          <span className="cg-text font-semibold tabular-nums">{progress}%</span>
        </div>

        <ProgressBar value={progress} label={`${course.title} progress`} className="mt-2" />

        <div className="mt-auto pt-5">
          <PrimaryButton fullWidth onClick={onOpen}>
            {CTA[state]}
          </PrimaryButton>
        </div>
      </div>
    </article>
  );
}
