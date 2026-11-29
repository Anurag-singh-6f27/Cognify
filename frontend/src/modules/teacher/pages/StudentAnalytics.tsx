import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  CheckCircle2,
  TrendingUp,
  Pause,
  SkipForward,
  PlayCircle,
  History,
} from "lucide-react";
import type { ReactNode } from "react";

import LoadingSkeleton from "../../../shared/components/ui/LoadingSkeleton";
import EmptyState from "../../../shared/components/ui/EmptyState";
import SegmentBar from "../components/analytics/SegmentBar";
import FlagBadges from "../components/analytics/FlagBadges";
import StudentTimeline from "../components/analytics/StudentTimeline";
import {
  getStudentCourseAnalytics,
  type StudentCourseAnalytics,
} from "../services/analytics.service";
import { formatDuration, formatWatchTime } from "../../../shared/utils/formatDuration";

export default function StudentAnalytics() {
  const { courseId, studentId } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState<StudentCourseAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Which video's event timeline is open (one at a time).
  const [openTimeline, setOpenTimeline] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await getStudentCourseAnalytics(
          Number(courseId),
          Number(studentId)
        );
        if (active) setData(result);
      } catch (err) {
        console.error(err);
        if (active) setError("Couldn't load this student's analytics.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [courseId, studentId]);

  if (loading) {
    return <LoadingSkeleton rows={5} />;
  }

  if (error || !data) {
    return (
      <EmptyState
        icon={<TrendingUp size={52} />}
        title="Couldn't load analytics"
        description={error ?? "Something went wrong."}
      />
    );
  }

  return (
    <div className="space-y-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
      >
        <ArrowLeft size={16} /> Back
      </button>

      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 text-xl font-bold text-white">
          {data.studentName.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">{data.studentName}</h1>
          <p className="text-sm text-slate-400">
            {data.studentEmail} &middot; {data.courseTitle}
          </p>
          <FlagBadges flags={data.flags} className="mt-2" />
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="flex items-center gap-2 text-sm text-slate-400">
            <TrendingUp size={16} /> Course Completion
          </p>
          <h3 className="mt-2 text-2xl font-bold text-white">
            {data.courseCompletionPercentage.toFixed(1)}%
          </h3>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="flex items-center gap-2 text-sm text-slate-400">
            <CheckCircle2 size={16} /> Videos Completed
          </p>
          <h3 className="mt-2 text-2xl font-bold text-white">
            {data.videosCompleted}/{data.totalVideos}
          </h3>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="flex items-center gap-2 text-sm text-slate-400">
            <Clock size={16} /> Total Watch Time
          </p>
          <h3 className="mt-2 text-2xl font-bold text-white">
            {formatDuration(data.totalWatchTimeSeconds)}
          </h3>
        </div>
      </div>

      {/* Per-video breakdown */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-white">
          Video-by-Video Breakdown
        </h2>

        {data.videos.length === 0 ? (
          <EmptyState
            icon={<PlayCircle size={52} />}
            title="No videos in this course yet"
            description="Add videos to this course to start tracking watch progress."
          />
        ) : (
          <div className="space-y-4">
            {data.videos.map((video) => (
              <div
                key={video.videoId}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-500">
                      Video {video.orderIndex}
                    </p>
                    <h3 className="text-lg font-semibold text-white">
                      {video.videoTitle}
                    </h3>
                  </div>

                  {video.completed ? (
                    <span className="flex w-fit items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
                      <CheckCircle2 size={14} /> Completed
                    </span>
                  ) : video.status === "NOT_STARTED" ? (
                    <span className="w-fit rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-medium text-slate-400">
                      Not started
                    </span>
                  ) : (
                    <span className="w-fit rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-medium text-slate-400">
                      In Progress
                    </span>
                  )}
                </div>

                <div className="mt-4">
                  <SegmentBar
                    durationSeconds={video.videoDurationSeconds}
                    watchedSegments={video.watchedSegments}
                    skippedSegments={video.skippedSegments}
                  />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                  <Stat
                    label="Completion"
                    value={`${video.completionPercentage.toFixed(0)}%`}
                  />
                  <Stat
                    label="Watched"
                    value={formatDuration(video.watchedDurationSeconds)}
                  />
                  <Stat
                    label="Last Position"
                    value={formatDuration(video.lastPositionSeconds)}
                  />
                  <Stat
                    label="Pauses"
                    value={video.pauseCount}
                    icon={<Pause size={13} />}
                  />
                  <Stat
                    label="Skips"
                    value={video.seekCount}
                    icon={<SkipForward size={13} />}
                  />
                  <Stat label="Replayed" value={formatWatchTime(video.replaySeconds ?? 0)} />
                  <Stat label="Skipped" value={formatWatchTime(video.skippedSeconds ?? 0)} />
                </div>

                {video.status !== "NOT_STARTED" && (
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenTimeline(openTimeline === video.videoId ? null : video.videoId)
                      }
                      aria-expanded={openTimeline === video.videoId}
                      className="flex items-center gap-1.5 text-sm text-cyan-400 transition hover:text-cyan-300"
                    >
                      <History size={14} />
                      {openTimeline === video.videoId ? "Hide event timeline" : "View event timeline"}
                    </button>

                    {openTimeline === video.videoId && (
                      <div className="mt-3 rounded-xl bg-slate-800/40 p-4">
                        <StudentTimeline
                          courseId={Number(courseId)}
                          studentId={Number(studentId)}
                          videoId={video.videoId}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-xl bg-slate-800/50 p-3">
      <p className="flex items-center gap-1.5 text-xs text-slate-500">
        {icon}
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}
