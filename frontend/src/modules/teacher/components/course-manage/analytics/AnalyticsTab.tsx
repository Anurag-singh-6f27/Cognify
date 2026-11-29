import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Clock, TrendingUp, ChevronRight, Download } from "lucide-react";

import LoadingSkeleton from "../../../../../shared/components/ui/LoadingSkeleton";
import EmptyState from "../../../../../shared/components/ui/EmptyState";
import { getCourseAnalytics, type CourseRosterEntry } from "../../../services/analytics.service";
import { formatDuration } from "../../../../../shared/utils/formatDuration";
import FlagBadges from "../../analytics/FlagBadges";
import VideoInsights from "../../analytics/VideoInsights";
import { downloadCsv, rosterToCsv } from "../../../utils/csv";

type View = "students" | "videos";

interface AnalyticsTabProps {
  courseId: number;
}

export default function AnalyticsTab({ courseId }: AnalyticsTabProps) {
  const navigate = useNavigate();
  const [roster, setRoster] = useState<CourseRosterEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<View>("students");

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getCourseAnalytics(courseId);
        if (active) setRoster(data);
      } catch (err) {
        console.error(err);
        if (active) setError("Couldn't load analytics for this course.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [courseId]);

  if (loading) return <LoadingSkeleton rows={4} />;

  if (error) {
    return (
      <EmptyState
        icon={<Users size={52} />}
        title="Something went wrong"
        description={error}
      />
    );
  }

  if (roster.length === 0) {
    return (
      <EmptyState
        icon={<Users size={52} />}
        title="No students enrolled"
        description="Enrol students in this course and their watch activity will show up here."
      />
    );
  }

  const avgCompletion =
    roster.reduce((sum, r) => sum + r.completionPercentage, 0) / roster.length;
  const totalWatch = roster.reduce((sum, r) => sum + r.totalWatchTimeSeconds, 0);
  const nobodyStarted = roster.every((r) => (r.videosStarted ?? (r.totalWatchTimeSeconds > 0 ? 1 : 0)) === 0);

  const exportCsv = () => {
    const day = new Date().toISOString().slice(0, 10);
    downloadCsv(`course-${courseId}-roster-${day}.csv`, rosterToCsv(roster));
  };

  return (
    <div className="space-y-6">
      {/* View switch + export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Analytics view" className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1">
          {(["students", "videos"] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={view === v}
              onClick={() => setView(v)}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
                view === v ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              {v === "students" ? "Students" : "Videos"}
            </button>
          ))}
        </div>

        {view === "students" && (
          <button
            type="button"
            onClick={exportCsv}
            className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-sm text-slate-300 transition hover:text-white"
          >
            <Download size={16} /> Export CSV
          </button>
        )}
      </div>

      {view === "videos" ? (
        <VideoInsights courseId={courseId} />
      ) : (
      <>
      {nobodyStarted && (
        <p className="rounded-xl border border-dashed border-slate-700 px-4 py-3 text-sm text-slate-400">
          {roster.length} {roster.length === 1 ? "student is" : "students are"} enrolled, but nobody has started
          watching yet.
        </p>
      )}

      {/* Summary strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="flex items-center gap-2 text-sm text-slate-400">
            <Users size={16} /> Enrolled
          </p>
          <h3 className="mt-2 text-2xl font-bold text-white">{roster.length}</h3>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="flex items-center gap-2 text-sm text-slate-400">
            <TrendingUp size={16} /> Avg. Completion
          </p>
          <h3 className="mt-2 text-2xl font-bold text-white">
            {avgCompletion.toFixed(1)}%
          </h3>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="flex items-center gap-2 text-sm text-slate-400">
            <Clock size={16} /> Total Watch Time
          </p>
          <h3 className="mt-2 text-2xl font-bold text-white">
            {formatDuration(totalWatch)}
          </h3>
        </div>
      </div>

      {/* Roster table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-500">
              <th className="px-6 py-4 font-medium">Student</th>
              <th className="px-6 py-4 font-medium">Progress</th>
              <th className="px-6 py-4 font-medium">Videos</th>
              <th className="px-6 py-4 font-medium">Watch Time</th>
              <th className="px-6 py-4 font-medium">Last Active</th>
              <th className="px-6 py-4 font-medium">Review</th>
              <th className="px-6 py-4" />
            </tr>
          </thead>
          <tbody>
            {roster.map((s) => (
              <tr
                key={s.studentId}
                onClick={() =>
                  navigate(`/teacher/course/${courseId}/student/${s.studentId}`)
                }
                className="cursor-pointer border-b border-slate-800/60 transition hover:bg-slate-800/40 last:border-0"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 text-sm font-bold text-white">
                      {s.studentName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-white">{s.studentName}</p>
                      <p className="text-xs text-slate-500">{s.studentEmail}</p>
                    </div>
                  </div>
                </td>

                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                        style={{
                          width: `${Math.min(100, s.completionPercentage)}%`,
                        }}
                      />
                    </div>
                    <span className="w-12 text-right text-sm text-slate-300">
                      {s.completionPercentage.toFixed(0)}%
                    </span>
                  </div>
                </td>

                <td className="px-6 py-4 text-slate-300">
                  {s.videosCompleted}/{s.totalVideos}
                </td>

                <td className="px-6 py-4 text-slate-300">
                  {formatDuration(s.totalWatchTimeSeconds)}
                </td>

                <td className="px-6 py-4 text-sm text-slate-400">
                  {s.lastAccessed
                    ? new Date(s.lastAccessed).toLocaleDateString()
                    : "Never"}
                </td>

                <td className="px-6 py-4">
                  <FlagBadges flags={s.flags} />
                </td>

                <td className="px-6 py-4 text-slate-500">
                  <ChevronRight size={18} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </>
      )}
    </div>
  );
}
