import type { ReactNode } from "react";

interface ActivityItemProps {
  icon: ReactNode;
  title: string;
  description: string;
  time: string;
  /** Makes the whole row clickable. */
  onClick?: () => void;
}

export default function ActivityItem({
  icon,
  title,
  description,
  time,
  onClick,
}: ActivityItemProps) {
  const body = (
    <>
      <div className="cg-gradient-soft flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-cyan-500">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <h4 className="cg-text truncate text-sm font-semibold">
          {title}
        </h4>

        <p className="cg-text-2 mt-0.5 truncate text-sm">
          {description}
        </p>
      </div>

      <span className="cg-text-3 shrink-0 whitespace-nowrap text-xs">
        {time}
      </span>
    </>
  );

  const classes =
    "cg-surface-2 cg-border flex w-full items-center gap-4 rounded-2xl p-4 text-left transition-colors";

  return onClick ? (
    <button type="button" onClick={onClick} className={`${classes} cg-focus hover:brightness-95`}>
      {body}
    </button>
  ) : (
    <div className={classes}>{body}</div>
  );
}
