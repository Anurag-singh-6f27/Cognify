import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  /** Small label above the title (e.g. today's date). */
  eyebrow?: ReactNode;
}

export default function PageHeader({
  title,
  subtitle,
  action,
  eyebrow,
}: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="mb-2">{eyebrow}</div>}

        <h1 className="cg-text text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h1>

        {subtitle && (
          <p className="cg-text-2 mt-2 text-base sm:text-lg">
            {subtitle}
          </p>
        )}
      </div>

      {action && (
        <div className="flex flex-wrap items-center gap-3">
          {action}
        </div>
      )}
    </div>
  );
}
