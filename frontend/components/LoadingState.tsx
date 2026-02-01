"use client";

export default function LoadingState() {
  return (
    <div className="space-y-4 mt-6">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="card-static p-6 skeleton-pulse"
          style={{ animationDelay: `${i * 0.2}s` }}
        >
          <div className="h-3 skeleton-shimmer rounded w-1/3 mb-4" />
          <div className="h-2.5 skeleton-shimmer rounded w-2/3 mb-3" />
          <div className="h-2.5 skeleton-shimmer rounded w-1/2" />
        </div>
      ))}
    </div>
  );
}
