import { useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, Clock, Tv2 } from "lucide-react";

import { formatDuration } from "../../../../shared/utils/formatDuration";
import type { CourseVideo } from "../../types";

const URL_RE = /(https?:\/\/[^\s]+)/g;
const TRAILING_PUNCT = /[)\].,;:!?'"]+$/;

/** Turns plain text into text + safe links (no dangerouslySetInnerHTML). */
function linkify(text: string) {
  return text.split(URL_RE).map((part, i) => {
    if (i % 2 === 0) return part;

    const trailing = part.match(TRAILING_PUNCT)?.[0] ?? "";
    const url = trailing ? part.slice(0, -trailing.length) : part;

    return (
      <span key={i}>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="cg-focus break-all text-cyan-500 underline-offset-2 hover:underline"
        >
          {url}
        </a>
        {trailing}
      </span>
    );
  });
}

/** Description pulled from YouTube when the lesson was added. */
export default function LessonDescription({ video }: { video: CourseVideo }) {
  const description = (video.description ?? "").trim();

  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);

  // show the "Show more" toggle only when the text is actually taller than the collapsed box
  useLayoutEffect(() => {
    setExpanded(false);
    const el = bodyRef.current;
    if (el) setOverflowing(el.scrollHeight > el.clientHeight + 4);
  }, [video.id, description]);

  return (
    <div>
      <h2 className="cg-text text-lg font-bold">About this lesson</h2>

      <div className="cg-text-2 mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        {video.channelTitle && (
          <span className="flex items-center gap-2">
            <Tv2 size={16} className="text-cyan-500" />
            {video.channelTitle}
          </span>
        )}
        <span className="flex items-center gap-2">
          <Clock size={16} className="text-cyan-500" />
          {formatDuration(video.duration)}
        </span>
      </div>

      {description ? (
        <div className="cg-surface-2 mt-4 rounded-xl p-4">
          <div
            ref={bodyRef}
            className={
              "cg-text-2 max-w-prose whitespace-pre-line break-words text-sm leading-relaxed " +
              (expanded ? "" : "max-h-40 overflow-hidden")
            }
          >
            {linkify(description)}
          </div>

          {overflowing && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="cg-focus mt-3 inline-flex items-center gap-1.5 rounded text-sm font-semibold text-cyan-500 hover:underline"
            >
              {expanded ? "Show less" : "Show more"}
              <ChevronDown
                size={16}
                className={"transition-transform " + (expanded ? "rotate-180" : "")}
              />
            </button>
          )}
        </div>
      ) : (
        <p className="cg-text-3 mt-4 text-sm">The video has no description on YouTube.</p>
      )}
    </div>
  );
}