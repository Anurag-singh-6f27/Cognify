import type { CourseVideoStats } from "../../services/analytics.service";

interface Props {
  stats: CourseVideoStats;
}

/**
 * Started and completed per lesson, in lesson order, with the drop from the previous lesson.
 * Bars are scaled to the number enrolled. Started is the light bar, completed the solid one.
 */
export default function LessonFunnel({ stats }: Props) {
  const { enrolled, videos } = stats;

  return (
    <ol className="space-y-4">
      {videos.map((v, i) => {
        const startedW = enrolled > 0 ? Math.min(100, (v.started / enrolled) * 100) : 0;
        const doneW = enrolled > 0 ? Math.min(100, (v.completed / enrolled) * 100) : 0;
        const drop = v.startedDropFromPrevious;

        return (
          <li key={v.videoId}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span className="cg-text min-w-0 truncate text-sm font-medium">
                {v.orderIndex}. {v.title}
              </span>
              <span className="cg-text-2 shrink-0 text-xs tabular-nums">
                Started {v.started} · Completed {v.completed} of {enrolled}
              </span>
            </div>

            <div
              className="cg-track relative h-3 w-full overflow-hidden rounded-full"
              role="img"
              aria-label={`${v.started} of ${enrolled} students started, ${v.completed} completed`}
            >
              <div
                className="absolute inset-y-0 left-0 rounded-full"
                style={{
                  width: `${startedW}%`,
                  background:
                    "repeating-linear-gradient(45deg,rgb(99 102 241 / 0.45) 0 4px,rgb(99 102 241 / 0.25) 4px 8px)",
                }}
              />
              <div
                className="cg-gradient absolute inset-y-0 left-0 rounded-full"
                style={{ width: `${doneW}%` }}
              />
            </div>

            {i > 0 && drop > 0 && (
              <p className="cg-text-3 mt-1 text-xs">
                {drop} fewer {drop === 1 ? "student" : "students"} started this lesson than the one before.
              </p>
            )}
          </li>
        );
      })}

      <li className="cg-text-3 flex items-center gap-4 text-xs">
        <span className="flex items-center gap-1.5">
          <span
            className="h-2.5 w-4 rounded-sm"
            style={{
              background:
                "repeating-linear-gradient(45deg,rgb(99 102 241 / 0.55) 0 3px,rgb(99 102 241 / 0.25) 3px 6px)",
            }}
          />
          Started
        </span>
        <span className="flex items-center gap-1.5">
          <span className="cg-gradient h-2.5 w-4 rounded-sm" />
          Completed
        </span>
      </li>
    </ol>
  );
}
