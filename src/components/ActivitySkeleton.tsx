export default function ActivitySkeleton() {
  return (
    <div
      className="flex flex-col divide-y divide-border bg-surface"
      aria-busy="true"
      aria-label="Loading GitHub and LeetCode activity"
    >
      {/* GitHub skeleton */}
      <div className="space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="h-4 w-40 animate-pulse rounded-[3px] bg-surface-subtle" />
          <div className="h-4 w-44 animate-pulse rounded-[3px] bg-surface-subtle" />
        </div>
        <div className="h-[112px] w-full animate-pulse rounded-[3px] border border-border bg-surface-subtle/60" />
        <div className="flex items-center justify-between">
          <div className="h-3 w-36 animate-pulse rounded-[3px] bg-surface-subtle" />
          <div className="h-3 w-24 animate-pulse rounded-[3px] bg-surface-subtle" />
        </div>
      </div>

      {/* LeetCode skeleton */}
      <div className="space-y-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="h-4 w-48 animate-pulse rounded-[3px] bg-surface-subtle" />
          <div className="h-4 w-56 animate-pulse rounded-[3px] bg-surface-subtle" />
        </div>
        <div className="h-[112px] w-full animate-pulse rounded-[3px] border border-border bg-surface-subtle/60" />
        <div className="space-y-2.5 border-t border-border pt-4">
          <div className="h-3 w-28 animate-pulse rounded-[3px] bg-surface-subtle" />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 4 }, (_, i) => (
              <div
                key={i}
                className="h-9 w-32 animate-pulse rounded-[3px] border border-border bg-surface-subtle/60"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
