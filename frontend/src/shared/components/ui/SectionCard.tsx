import type { ReactNode } from "react";

interface SectionCardProps {
  children: ReactNode;

  title?: string;

  /** Small grey line under the title. */
  subtitle?: string;

  className?: string;

  action?: ReactNode;
}

export default function SectionCard({
  children,
  title,
  subtitle,
  className = "",
  action,
}: SectionCardProps) {
  return (
    <section className={`cg-card ${className}`}>
      {(title || action) && (
        <div className="cg-border-b flex items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <h2 className="cg-text truncate text-lg font-semibold tracking-tight">
              {title}
            </h2>

            {subtitle && <p className="cg-text-3 mt-0.5 text-sm">{subtitle}</p>}
          </div>

          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}

      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}
