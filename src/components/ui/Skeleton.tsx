export function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-slate-200/75 dark:bg-slate-800 ${className}`}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading content">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <SkeletonBlock className="h-4 w-24" />
              <SkeletonBlock className="h-10 w-10 rounded-xl" />
            </div>
            <SkeletonBlock className="mt-5 h-8 w-36" />
            <SkeletonBlock className="mt-3 h-3 w-28" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
          <SkeletonBlock className="h-5 w-44" />
          <SkeletonBlock className="mt-6 h-64 w-full" />
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <SkeletonBlock className="h-5 w-36" />
          <SkeletonBlock className="mx-auto mt-8 h-48 w-48 rounded-full" />
        </div>
      </div>
    </div>
  );
}
