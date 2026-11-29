import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export default function EmptyState({
  icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="cg-card flex flex-col items-center justify-center px-6 py-14 text-center sm:py-16">
      {icon && (
        <div className="cg-gradient-soft mb-5 flex h-20 w-20 items-center justify-center rounded-3xl text-cyan-500">
          {icon}
        </div>
      )}

      <h3 className="cg-text text-xl font-semibold tracking-tight sm:text-2xl">
        {title}
      </h3>

      <p className="cg-text-2 mt-3 max-w-md">
        {description}
      </p>

      {action && (
        <div className="mt-8">
          {action}
        </div>
      )}
    </div>
  );
}
