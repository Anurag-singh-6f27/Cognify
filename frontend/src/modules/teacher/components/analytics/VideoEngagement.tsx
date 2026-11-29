import { useEffect, useState } from "react";
import { Film } from "lucide-react";

import SectionCard from "../../../../shared/components/ui/SectionCard";
import SkeletonBlock from "../../../../shared/components/ui/SkeletonBlock";
import { BarList } from "../../../../shared/components/charts";
import {
  getCourseVideoStats,
  type CourseVideoStats,
} from "../../services/analytics.service";

interface Props {
  courseId: number;
}

/**
 * Per-video engagement for one course: where students drop off and which videos they skip
 * around in. One request returns exact numbers for any class size.
 */
export default function VideoEngagement({ courseId }: Props) {
  const [stats, setStats] = useState<CourseVideoStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getCourseVideoStats(courseId);
        if (active) setStats(data);
      } catch (err) {
        console.error(err);
        if (active) setError("Couldn't load video engagement for this course.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [courseId]);

  const started = (stats?.videos ?? []).filter((v) => v.started > 0);

  const lowest = [...started].sort((a, b) => a.avgCompletion - b.avgCompletion).slice(0, 5);
  const mostSeeked = [...started]
    .filter((v) => v.seeksPerViewer > 0)
    .sort((a, b) => b.seeksPerViewer - a.seeksPerViewer)
    .slice(0, 5);
  const maxSeeks = Math.max(1, ...mostSeeked.map((v) => v.seeksPerViewer));

  return (
    <SectionCard
      title="Video Engagement"
      subtitle="Where students drop off and skip around"
      className="h-full"
    >
      {loading ? (
        <div className="grid gap-6 md:grid-cols-2">
          <SkeletonBlock className="h-44" />
          <SkeletonBlock className="h-44" />
        </div>
      ) : error ? (
        <p className="cg-text-2 py-8 text-center text-sm">{error}</p>
      ) : started.length === 0 ? (
        <div className="cg-text-3 flex flex-col items-center gap-3 py-8 text-center text-sm">
          <Film size={28} />
          Video data will appear once students start watching.
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h3 className="cg-text mb-4 text-sm font-semibold">Lowest completion</h3>
            <BarList
              items={lowest.map((v) => ({
                id: v.videoId,
                label: `${v.orderIndex}. ${v.title}`,
                value: v.avgCompletion,
                // Under 3 viewers a percentage misleads, so say how many finished instead.
                display: v.started < 3 ? `${v.completed} of ${v.started} done` : `${Math.round(v.avgCompletion)}%`,
                hint: `${v.started} viewer${v.started === 1 ? "" : "s"} of ${stats?.enrolled ?? 0} enrolled`,
              }))}
            />
          </div>

          <div>
            <h3 className="cg-text mb-4 text-sm font-semibold">Most skipped around</h3>
            {mostSeeked.length === 0 ? (
              <p className="cg-text-3 text-sm">No seeking activity recorded.</p>
            ) : (
              <BarList
                max={maxSeeks}
                items={mostSeeked.map((v) => ({
                  id: v.videoId,
                  label: `${v.orderIndex}. ${v.title}`,
                  value: v.seeksPerViewer,
                  display: `${v.seeksPerViewer} per viewer`,
                  hint: `${v.forwardSeeksPerViewer} forward, ${v.backwardSeeksPerViewer} back`,
                }))}
              />
            )}
          </div>
        </div>
      )}
    </SectionCard>
  );
}
