import { useId } from "react";
import { Pencil, PlayCircle, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getCourseThumbnail } from "../../../../shared/utils/courseThumbnails";

export interface TeacherCourse {
  id: number;
  title: string;
  description: string;
  totalVideos: number;
}

interface Props {
  course: TeacherCourse;
  /** Enrolled students; `undefined` while the rosters are still loading. */
  students?: number;
  /** Average completion (0-100) across enrolled students. */
  avgCompletion?: number;
  statsLoading?: boolean;
}

/**
 * Placeholder thumbnail (inline SVG, no image file needed).
 * Replace with <img src={course.thumbnailUrl} /> once teachers can upload one.
 */
function ThumbnailPlaceholder() {
  const id = useId();

  return (
    <svg
      viewBox="0 0 600 400"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      role="img"
      aria-label="Online course thumbnail placeholder"
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c3aed" />
          <stop offset="0.55" stopColor="#4f46e5" />
          <stop offset="1" stopColor="#0891b2" />
        </linearGradient>
      </defs>

      <rect width="600" height="400" fill={`url(#${id}-bg)`} />

      {/* soft background shapes */}
      <circle cx="540" cy="30" r="130" fill="#fff" opacity="0.08" />
      <circle cx="40" cy="380" r="150" fill="#fff" opacity="0.07" />

      {/* laptop: screen */}
      <rect x="160" y="100" width="280" height="180" rx="14" fill="#0b1226" />
      <rect x="172" y="112" width="256" height="156" rx="8" fill="#1e2a52" />

      {/* lesson video */}
      <rect x="184" y="124" width="140" height="84" rx="6" fill="#4f46e5" />
      <circle cx="254" cy="166" r="22" fill="#fff" />
      <path d="M247 155 L247 177 L266 166 Z" fill="#4f46e5" />

      {/* lesson outline (right) */}
      <rect x="338" y="126" width="78" height="8" rx="4" fill="#fff" opacity="0.85" />
      <rect x="338" y="144" width="60" height="6" rx="3" fill="#fff" opacity="0.4" />
      <rect x="338" y="158" width="70" height="6" rx="3" fill="#fff" opacity="0.4" />
      <rect x="338" y="172" width="50" height="6" rx="3" fill="#fff" opacity="0.4" />
      <rect x="338" y="190" width="78" height="14" rx="7" fill="#06b6d4" />

      {/* progress */}
      <rect x="184" y="228" width="232" height="8" rx="4" fill="#fff" opacity="0.2" />
      <rect x="184" y="228" width="150" height="8" rx="4" fill="#22d3ee" />
      <rect x="184" y="246" width="110" height="6" rx="3" fill="#fff" opacity="0.3" />

      {/* laptop: base */}
      <path d="M130 284 H470 L452 304 Q450 308 444 308 H156 Q150 308 148 304 Z" fill="#c7d2fe" />
      <rect x="270" y="284" width="60" height="6" rx="3" fill="#818cf8" />

      {/* floating book */}
      <g transform="translate(104 230) rotate(-10)">
        <rect x="0" y="0" width="70" height="86" rx="6" fill="#fff" />
        <rect x="0" y="0" width="14" height="86" rx="6" fill="#22d3ee" />
        <rect x="26" y="20" width="34" height="6" rx="3" fill="#4f46e5" opacity="0.7" />
        <rect x="26" y="34" width="26" height="5" rx="2.5" fill="#4f46e5" opacity="0.35" />
        <rect x="26" y="46" width="30" height="5" rx="2.5" fill="#4f46e5" opacity="0.35" />
      </g>

      {/* graduation cap */}
      <g transform="translate(372 14)">
        <path d="M60 0 L120 28 L60 56 L0 28 Z" fill="#fff" />
        <path d="M24 44 V68 Q60 90 96 68 V44 L60 60 Z" fill="#e0e7ff" />
        <line x1="114" y1="31" x2="114" y2="70" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
        <circle cx="114" cy="74" r="6" fill="#fde047" />
      </g>

      {/* code brackets */}
      <text x="112" y="92" fontSize="44" fontWeight="700" fill="#fff" opacity="0.9" fontFamily="ui-monospace, Menlo, Consolas, monospace">
        {"</>"}
      </text>

      {/* sparkles */}
      <circle cx="484" cy="250" r="5" fill="#fff" opacity="0.7" />
      <circle cx="140" cy="40" r="4" fill="#fff" opacity="0.6" />
      <circle cx="468" cy="344" r="3" fill="#fff" opacity="0.5" />
    </svg>
  );
}

/**
 * Udemy-style course card, adapted for teachers: instead of rating and price it shows
 * enrolled students and average completion, and the button is "Manage" instead of
 * "Add to cart".
 *
 * Status is a placeholder until the backend exposes it:
 * a course with no videos is shown as Draft, otherwise Public.
 */
export default function TeacherCourseCard({
  course,
  students,
  avgCompletion,
  statsLoading = false,
}: Props) {
  const navigate = useNavigate();
  const open = () => navigate(`/teacher/course/${course.id}`);

  const thumbnail = getCourseThumbnail(course.id);
  const isDraft = course.totalVideos === 0;
  const hasStudents = (students ?? 0) > 0;

  return (
    <article
      onClick={open}
      className="cg-card cg-card-hover group flex h-full cursor-pointer flex-col p-5"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden rounded-xl">
        {thumbnail ? (
          <img src={thumbnail} alt="" className="h-full w-full object-cover" />
        ) : (
          <ThumbnailPlaceholder />
        )}

        {/* Status chip (like Udemy's "Bestseller" tag) */}
        <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
          <span
            className={`h-2 w-2 rounded-full ${
              isDraft ? "bg-amber-400" : "bg-emerald-400"
            }`}
          />
          {isDraft ? "Draft" : "Public"}
        </span>

        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/65 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <span className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-900">
            <Pencil size={15} />
            Edit course
          </span>
        </div>
      </div>

      {/* Title + description */}
      <h3 className="cg-text mt-5 line-clamp-2 text-xl font-bold leading-snug tracking-tight">
        {course.title}
      </h3>

      <p className="cg-text-2 mt-1.5 line-clamp-2 text-base">
        {course.description || "No description provided."}
      </p>

      {/* Stats: two equal tiles */}
      <div className="mt-auto grid grid-cols-2 gap-3 pt-5">
        <div className="cg-surface-2 cg-border flex items-center gap-3 rounded-xl px-3 py-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-500">
            <Users size={18} />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="cg-text block text-base font-bold">
              {statsLoading && students === undefined ? "…" : students ?? 0}
            </span>
            <span className="cg-text-3 block text-xs">
              {students === 1 ? "Student" : "Students"}
            </span>
          </span>
        </div>

        <div className="cg-surface-2 cg-border flex items-center gap-3 rounded-xl px-3 py-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-500">
            <PlayCircle size={18} />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="cg-text block text-base font-bold">
              {course.totalVideos}
            </span>
            <span className="cg-text-3 block text-xs">
              {course.totalVideos === 1 ? "Video" : "Videos"}
            </span>
          </span>
        </div>
      </div>

      {/* Footer: completion (where the price sits on Udemy) + manage button */}
      <div
        className="mt-5 flex items-center justify-between gap-3 pt-4"
        style={{ borderTop: "1px solid var(--cg-border)" }}
      >
        <div className="min-w-0">
          <div className="cg-text-3 text-xs font-medium">Avg. completion</div>
          <div className="cg-text mt-0.5 text-xl font-bold leading-none">
            {statsLoading && avgCompletion === undefined
              ? "…"
              : hasStudents
              ? `${Math.round(avgCompletion ?? 0)}%`
              : "No data yet"}
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            open();
          }}
          className="cg-focus inline-flex h-11 shrink-0 items-center justify-center rounded-lg border border-violet-500 px-6 text-sm font-bold text-violet-500 transition-colors hover:bg-violet-500/10"
        >
          Manage
        </button>
      </div>
    </article>
  );
}