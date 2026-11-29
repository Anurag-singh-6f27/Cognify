interface LoadingSkeletonProps {
  rows?: number;
  className?: string;
}

export default function LoadingSkeleton({
  rows = 3,
  className = "",
}: LoadingSkeletonProps) {
  return (
    <div className={`space-y-4 ${className}`} aria-busy="true">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="cg-card animate-pulse p-6">
          <div className="cg-track h-6 w-1/3 rounded" />

          <div className="cg-track mt-4 h-4 w-full rounded" />

          <div className="cg-track mt-2 h-4 w-2/3 rounded" />

          <div className="cg-track mt-6 h-10 w-32 rounded-xl" />
        </div>
      ))}
    </div>
  );
}
