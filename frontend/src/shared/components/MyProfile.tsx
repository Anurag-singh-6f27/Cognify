import { useEffect, useRef, useState, type ReactNode } from "react";
import { BookOpen, Check, CheckCircle2, Copy, Mail, PlayCircle, X } from "lucide-react";

import Avatar from "./Avatar";
import ProgressBar from "./ui/ProgressBar";

interface MyProfileProps {
  isOpen: boolean;
  onClose: () => void;
  /** { id, name, email, coursesEnrolled, completedCourses, inProgressCourses, progress } */
  student: any;
  /** Defaults to "student" (the sidebar doesn't pass it). */
  role?: "student" | "teacher";
  /** Show placeholders instead of numbers while they load. */
  statsLoading?: boolean;
}

const GENERIC_IDS = ["STUDENT", "TEACHER", ""];

function StatTile({
  icon,
  label,
  value,
  loading,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  loading?: boolean;
}) {
  return (
    <div className="cg-surface-2 rounded-2xl p-3.5">
      <span className="cg-gradient-soft mb-3 flex h-9 w-9 items-center justify-center rounded-xl">
        {icon}
      </span>
      {loading ? (
        <div className="cg-track h-6 w-8 animate-pulse rounded" />
      ) : (
        <p className="cg-text text-2xl font-bold leading-none tabular-nums">{value}</p>
      )}
      <p className="cg-text-3 mt-1.5 text-xs">{label}</p>
    </div>
  );
}

export default function MyProfile({
  isOpen,
  onClose,
  student,
  role = "student",
  statsLoading = false,
}: MyProfileProps) {
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Escape closes, background doesn't scroll, focus lands on the close button.
  useEffect(() => {
    if (!isOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const name: string = student?.name || (role === "teacher" ? "Teacher" : "Student");
  const email: string =
    student?.email && student.email !== "Not Available" ? student.email : "";
  const id = String(student?.id ?? "");
  const showId = !GENERIC_IDS.includes(id);

  const enrolled = Number(student?.coursesEnrolled ?? 0) || 0;
  const inProgress = Number(student?.inProgressCourses ?? 0) || 0;
  const completed = Number(student?.completedCourses ?? 0) || 0;
  const progress = Math.min(100, Math.max(0, Math.round(Number(student?.progress ?? 0) || 0)));

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable - ignore */
    }
  };

  return (
    <div
      role="presentation"
      onMouseDown={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-title"
        onMouseDown={(e) => e.stopPropagation()}
        className="cg-card cg-fade-up relative max-h-[92vh] w-full max-w-md overflow-y-auto !rounded-3xl"
      >
        {/* Banner */}
        <div className="cg-gradient cg-on-accent relative h-28 overflow-hidden">
          <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 left-10 h-44 w-44 rounded-full bg-white/10 blur-3xl" />

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="cg-on-accent cg-focus absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/25 transition-colors hover:bg-black/40"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 pb-6">
          {/* Avatar overlaps the banner */}
          <Avatar name={name} size={88} bordered className="relative z-10 -mt-11 shadow-xl shadow-indigo-500/25" />

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <h2 id="profile-title" className="cg-text text-2xl font-bold tracking-tight">
              {name}
            </h2>
            <span className="cg-gradient-soft cg-text-2 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
              {role}
            </span>
          </div>

          <div className="mt-2 space-y-1.5">
            <p className="cg-text-2 flex items-center gap-2 text-sm">
              <Mail size={15} className="cg-text-3 shrink-0" />
              <span className={email ? "truncate" : "cg-text-3 italic"}>
                {email || "Email not available"}
              </span>
            </p>

            {showId && (
              <p className="cg-text-2 flex items-center gap-2 text-sm">
                <span className="cg-text-3 w-[15px] shrink-0 text-center text-xs font-bold">#</span>
                <span className="truncate">ID: {id}</span>
                <button
                  type="button"
                  onClick={copyId}
                  aria-label="Copy ID"
                  className="cg-focus cg-text-3 cg-hover-surface flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors"
                >
                  {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                </button>
              </p>
            )}
          </div>

          {role === "student" && (
            <>
              <div className="cg-border-t mt-5 pt-5">
                <h3 className="cg-text-2 mb-3 text-xs font-semibold uppercase tracking-wide">
                  Learning
                </h3>

                <div className="grid grid-cols-3 gap-3">
                  <StatTile
                    icon={<BookOpen size={17} className="text-indigo-400" />}
                    label="Enrolled"
                    value={enrolled}
                    loading={statsLoading}
                  />
                  <StatTile
                    icon={<PlayCircle size={17} className="text-cyan-500" />}
                    label="In progress"
                    value={inProgress}
                    loading={statsLoading}
                  />
                  <StatTile
                    icon={<CheckCircle2 size={17} className="text-emerald-500" />}
                    label="Completed"
                    value={completed}
                    loading={statsLoading}
                  />
                </div>
              </div>

              <div className="cg-surface-2 mt-4 rounded-2xl p-4">
                <div className="mb-2.5 flex items-baseline justify-between">
                  <span className="cg-text-2 text-sm font-medium">Overall progress</span>
                  <span className="cg-text text-lg font-bold tabular-nums">
                    {statsLoading ? "—" : `${progress}%`}
                  </span>
                </div>
                <ProgressBar value={statsLoading ? 0 : progress} label="Overall progress" />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
