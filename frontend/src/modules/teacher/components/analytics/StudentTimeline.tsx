import { useEffect, useState } from "react";

import SkeletonBlock from "../../../../shared/components/ui/SkeletonBlock";
import {
  getStudentVideoTimeline,
  type StudentVideoTimeline,
  type TimelineEvent,
} from "../../services/analytics.service";
import { mmss } from "../../utils/format";

interface Props {
  courseId: number;
  studentId: number;
  videoId: number;
}

function describe(e: TimelineEvent): string {
  switch (e.type) {
    case "PLAY":
      return `Played from ${mmss(e.positionSec)}`;
    case "PAUSE":
      return `Paused at ${mmss(e.positionSec)}`;
    case "SEEK": {
      const from = e.fromSec ?? 0;
      const dir = e.positionSec >= from ? "forward" : "back";
      return `Jumped ${dir} from ${mmss(from)} to ${mmss(e.positionSec)}`;
    }
    case "BUFFER":
      return `Buffering at ${mmss(e.positionSec)}`;
    case "ENDED":
      return `Reached the end at ${mmss(e.positionSec)}`;
    default:
      return `${e.type} at ${mmss(e.positionSec)}`;
  }
}

/** Discrete playback events for one student on one video, oldest first. */
export default function StudentTimeline({ courseId, studentId, videoId }: Props) {
  const [data, setData] = useState<StudentVideoTimeline | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await getStudentVideoTimeline(courseId, studentId, videoId);
        if (active) setData(result);
      } catch (err) {
        console.error(err);
        if (active) setError("Couldn't load the event timeline.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [courseId, studentId, videoId]);

  if (loading) return <SkeletonBlock className="h-24" />;
  if (error) return <p className="cg-text-2 text-sm">{error}</p>;
  if (!data) return null;

  return (
    <div>
      {data.events.length === 0 ? (
        <p className="cg-text-2 text-sm">No playback events are recorded for this video.</p>
      ) : (
        <ol className="max-h-80 space-y-1 overflow-y-auto pr-1 text-sm">
          {data.events.map((e, i) => (
            <li key={`${e.at}-${i}`} className="flex items-baseline gap-3">
              <time dateTime={e.at} className="cg-text-3 w-40 shrink-0 text-xs tabular-nums">
                {new Date(e.at).toLocaleString()}
              </time>
              <span className="cg-text">{describe(e)}</span>
            </li>
          ))}
        </ol>
      )}

      <p className="cg-text-3 mt-3 text-xs">{data.retentionNote}</p>
    </div>
  );
}
