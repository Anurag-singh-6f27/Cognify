import { Clock, Eye, PlayCircle, SkipForward, TrendingDown } from "lucide-react";
import type { ComponentType } from "react";

import type { EngagementFlag } from "../../services/analytics.service";

interface FlagInfo {
  label: string;
  /** Plain-language explanation shown on hover and to screen readers. */
  explain: string;
  Icon: ComponentType<{ size?: number; "aria-hidden"?: boolean }>;
}

/**
 * Wording is deliberate: these describe watch activity and ask for a look. They never say
 * "cheating" or "attention". The exact day and percentage limits are set on the server.
 */
export const FLAG_INFO: Record<EngagementFlag, FlagInfo> = {
  NOT_STARTED: {
    label: "Hasn't begun",
    explain: "Enrolled for a while with no watch activity yet.",
    Icon: PlayCircle,
  },
  STALLED: {
    label: "Gone quiet",
    explain: "No watch activity for a couple of weeks and the course isn't finished.",
    Icon: Clock,
  },
  LOW_COMPLETION: {
    label: "Behind",
    explain: "Low completion given how long they have been enrolled.",
    Icon: TrendingDown,
  },
  SKIP_HEAVY: {
    label: "Skips a lot",
    explain: "A large share of the lessons they opened was jumped over and not watched.",
    Icon: SkipForward,
  },
  UNUSUAL_ACTIVITY: {
    label: "Unusual activity, review",
    explain:
      "The watch data for at least one lesson looked unusual. Open the event timeline to review it. This is a prompt to look, not a conclusion.",
    Icon: Eye,
  },
};

interface Props {
  flags?: EngagementFlag[] | null;
  /** Shown when there are no flags. Leave undefined to render nothing. */
  emptyText?: string;
  className?: string;
}

/** Engagement flags as small labelled chips (icon + text, never colour alone). */
export default function FlagBadges({ flags, emptyText, className = "" }: Props) {
  const list = (flags ?? []).filter((f) => f in FLAG_INFO);

  if (list.length === 0) {
    return emptyText ? <span className="cg-text-3 text-xs">{emptyText}</span> : null;
  }

  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`} aria-label="Engagement flags">
      {list.map((flag) => {
        const { label, explain, Icon } = FLAG_INFO[flag];
        return (
          <li
            key={flag}
            title={explain}
            aria-label={`${label}. ${explain}`}
            className="flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-500"
          >
            <Icon size={12} aria-hidden />
            {label}
          </li>
        );
      })}
    </ul>
  );
}
