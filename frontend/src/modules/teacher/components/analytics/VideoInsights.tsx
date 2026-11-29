import { useEffect, useState } from "react";
import { Film } from "lucide-react";

import SectionCard from "../../../../shared/components/ui/SectionCard";
import SkeletonBlock from "../../../../shared/components/ui/SkeletonBlock";
import EmptyState from "../../../../shared/components/ui/EmptyState";
import {
  getCourseVideoStats,
  getVideoHeatmap,
  type CourseVideoStats,
  type VideoCohortStat,
  type VideoHeatmap,
} from "../../services/analytics.service";
import { formatWatchTime } from "../../../../shared/utils/formatDuration";
import { mmss } from "../../utils/format";
import HeatmapStrip from "./HeatmapStrip";
import LessonFunnel from "./LessonFunnel";

interface Props {
  courseId: number;
}

const HINT_TEXT: Record<string, string> = {
  DROP_OFF_SPIKE: "Many students stopped at the same spot",
  CHECK_DURATION: "Check the video length: the numbers may be off",
};

/** The "Videos" view of a course: funnel, per-video table, and a heatmap for the selected video. */
export default function VideoInsights({ courseId }: Props) {
  const [stats, setStats] = useState<CourseVideoStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selected, setSelected] = useState<number | null>(null);
  const [heatmap, setHeatmap] = useState<VideoHeatmap | null>(null);
  const [heatLoading, setHeatLoading] = useState(false);
  const [heatError, setHeatError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        setLoading(true);
        setError(null);
        setSelected(null);
        const data = await getCourseVideoStats(courseId);
        if (active) setStats(data);
      } catch (err) {
        console.error(err);
        if (active) setError("Couldn't load video insights for this course.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [courseId]);

  useEffect(() => {
    if (selected === null) {
      setHeatmap(null);
      return;
    }

    let active = true;

    (async () => {
      try {
        setHeatLoading(true);
        setHeatError(null);
        const data = await getVideoHeatmap(selected);
        if (active) setHeatmap(data);
      } catch (err) {
        console.error(err);
        if (active) setHeatError("Couldn't load the timeline for this video.");
      } finally {
        if (active) setHeatLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [selected]);

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonBlock className="h-48" />
        <SkeletonBlock className="h-64" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <EmptyState
        icon={<Film size={52} />}
        title="Something went wrong"
        description={error ?? "Video insights are unavailable right now."}
      />
    );
  }

  if (stats.videos.length === 0) {
    return (
      <EmptyState
        icon={<Film size={52} />}
        title="No videos yet"
        description="Add videos to this course and video insights will appear here."
      />
    );
  }

  if (stats.enrolled === 0) {
    return (
      <EmptyState
        icon={<Film size={52} />}
        title="No students enrolled"
        description="Enrol students in this course to see how they watch each lesson."
      />
    );
  }

  const anyStarted = stats.videos.some((v) => v.started > 0);
  const chosen = stats.videos.find((v) => v.videoId === selected) ?? null;

  return (
    <div className="space-y-6">
      {!anyStarted && (
        <p className="cg-text-2 rounded-xl border border-dashed border-slate-700 px-4 py-3 text-sm">
          {stats.enrolled} {stats.enrolled === 1 ? "student is" : "students are"} enrolled, but nobody has
          started a video yet.
        </p>
      )}

      <SectionCard title="Lesson funnel" subtitle="How many students start and finish each lesson">
        <LessonFunnel stats={stats} />
      </SectionCard>

      <SectionCard title="Videos" subtitle="Select a video to see where in it students watch, replay, skip and stop">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="cg-text-3 border-b border-slate-800 text-xs uppercase tracking-wider">
                <th className="py-3 pr-4 font-medium">Lesson</th>
                <th className="px-3 py-3 font-medium">Started</th>
                <th className="px-3 py-3 font-medium">Completed</th>
                <th className="px-3 py-3 font-medium">Avg. watched</th>
                <th className="px-3 py-3 font-medium">Replayed</th>
                <th className="px-3 py-3 font-medium">Skipped</th>
                <th className="px-3 py-3 font-medium">Seeks / viewer</th>
                <th className="px-3 py-3 font-medium">Stopped here</th>
              </tr>
            </thead>
            <tbody>
              {stats.videos.map((v) => (
                <VideoRowView
                  key={v.videoId}
                  video={v}
                  enrolled={stats.enrolled}
                  isSelected={v.videoId === selected}
                  onSelect={() => setSelected(v.videoId === selected ? null : v.videoId)}
                />
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {chosen && (
        <SectionCard title={`${chosen.orderIndex}. ${chosen.title}`} subtitle="Watch activity across the video">
          {heatLoading ? (
            <SkeletonBlock className="h-40" />
          ) : heatError ? (
            <p className="cg-text-2 text-sm">{heatError}</p>
          ) : heatmap ? (
            <HeatmapStrip heatmap={heatmap} />
          ) : null}
        </SectionCard>
      )}
    </div>
  );
}

function VideoRowView({
  video: v,
  enrolled,
  isSelected,
  onSelect,
}: {
  video: VideoCohortStat;
  enrolled: number;
  isSelected: boolean;
  onSelect: () => void;
}) {
  // With fewer than 3 viewers percentages mislead, so show counts.
  const small = v.started > 0 && v.started < 3;
  const none = v.started === 0;

  return (
    <tr
      className={`border-b border-slate-800/60 last:border-0 ${isSelected ? "bg-slate-800/40" : ""}`}
    >
      <td className="py-3 pr-4">
        <button
          type="button"
          onClick={onSelect}
          aria-expanded={isSelected}
          className="cg-focus cg-text text-left font-medium hover:underline"
        >
          {v.orderIndex}. {v.title}
        </button>
        {v.hints.length > 0 && (
          <ul className="mt-1 space-y-0.5">
            {v.hints.map((h) => (
              <li key={h} className="text-xs text-amber-500">
                {HINT_TEXT[h] ?? h}
              </li>
            ))}
          </ul>
        )}
      </td>
      <td className="cg-text-2 px-3 py-3 tabular-nums">
        {v.started}/{enrolled}
      </td>
      <td className="cg-text-2 px-3 py-3 tabular-nums">
        {small || none ? `${v.completed} of ${v.started}` : `${v.completed} (${Math.round(v.starterCompletionRate)}%)`}
      </td>
      <td className="cg-text-2 px-3 py-3 tabular-nums">
        {none ? "--" : small ? formatWatchTime(v.avgWatchSeconds) : `${Math.round(v.avgCompletion)}%`}
      </td>
      <td className="cg-text-2 px-3 py-3 tabular-nums">
        {none || small ? "--" : `${Math.round(v.replayRatio * 100)}%`}
      </td>
      <td className="cg-text-2 px-3 py-3 tabular-nums">
        {none || small ? "--" : `${Math.round(v.skipRatio * 100)}%`}
      </td>
      <td className="cg-text-2 px-3 py-3 tabular-nums">
        {none ? "--" : v.seeksPerViewer}
        {!none && (
          <span className="cg-text-3 text-xs">
            {" "}
            ({v.forwardSeeksPerViewer} fwd, {v.backwardSeeksPerViewer} back)
          </span>
        )}
      </td>
      <td className="cg-text-2 px-3 py-3 tabular-nums">
        {v.topStopBucket ? `${mmss(v.topStopBucket.start)} to ${mmss(v.topStopBucket.end)}` : "--"}
      </td>
    </tr>
  );
}
