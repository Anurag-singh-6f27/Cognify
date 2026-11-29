import { useCallback, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCircle2, PlayCircle } from "lucide-react";

import { useDismiss } from "../../../shared/layouts/useDismiss";
import { timeAgo } from "../../../shared/utils/timeAgo";
import { useTeacherInsights } from "../hooks/useTeacherInsights";
import { buildActivity } from "../utils/insights";
import SkeletonBlock from "../../../shared/components/ui/SkeletonBlock";

const DAY_MS = 86_400_000;

/**
 * Notification bell. There is no notifications API, so it shows the most recent
 * student activity (derived from the analytics data). The data is only fetched
 * the first time the bell is opened, so it never slows down page loads.
 */
export default function TeacherNotifications() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [requested, setRequested] = useState(false);

  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  const { courses, rosters, coursesLoading, rostersLoading, error } =
    useTeacherInsights(requested);

  const loading = requested && (coursesLoading || rostersLoading);

  const events = useMemo(
    () => buildActivity(courses, rosters, 6),
    [courses, rosters]
  );

  const hasRecent = useMemo(
    () => events.some((e) => Date.now() - new Date(e.at).getTime() < DAY_MS),
    [events]
  );

  const toggle = () => {
    setOpen((value) => !value);
    setRequested(true);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-label="Notifications"
        aria-haspopup="true"
        aria-expanded={open}
        className="cg-focus cg-text-2 cg-hover-surface relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors"
      >
        <Bell size={19} />
        {!loading && hasRecent && (
          <span
            className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-rose-500"
            aria-label="New activity"
          />
        )}
      </button>

      {open && (
        <div className="cg-card cg-pop fixed inset-x-4 top-[4.25rem] z-50 overflow-hidden sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96">
          <div className="cg-border-b px-5 py-4">
            <p className="cg-text font-semibold">Recent student activity</p>
            <p className="cg-text-3 text-xs">Based on when learners last visited your courses</p>
          </div>

          <div className="max-h-[22rem] overflow-y-auto p-2">
            {loading ? (
              <div className="space-y-2 p-2">
                <SkeletonBlock className="h-12" />
                <SkeletonBlock className="h-12" />
                <SkeletonBlock className="h-12" />
              </div>
            ) : error ? (
              <p className="cg-text-2 p-5 text-center text-sm">{error}</p>
            ) : events.length === 0 ? (
              <p className="cg-text-2 p-5 text-center text-sm">
                No student activity yet.
              </p>
            ) : (
              events.map((event) => (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate(`/teacher/course/${event.courseId}/student/${event.studentId}`);
                  }}
                  className="cg-hover-surface flex w-full items-start gap-3 rounded-xl p-3 text-left transition-colors"
                >
                  <span className="cg-gradient-soft mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-cyan-500">
                    {event.kind === "completed" ? <CheckCircle2 size={17} /> : <PlayCircle size={17} />}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="cg-text block truncate text-sm font-medium">
                      {event.studentName}
                    </span>
                    <span className="cg-text-2 block truncate text-xs">
                      {event.kind === "completed" ? "Completed" : "Watching"} {event.courseTitle}
                    </span>
                  </span>

                  <span className="cg-text-3 shrink-0 text-[11px]">{timeAgo(event.at)}</span>
                </button>
              ))
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate("/teacher/analytics");
            }}
            className="cg-border-t cg-hover-surface w-full px-5 py-3 text-center text-sm font-medium text-cyan-500 transition-colors"
          >
            View all analytics
          </button>
        </div>
      )}
    </div>
  );
}
