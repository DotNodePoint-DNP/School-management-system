export default function DashboardLoading() {
  return (
    <div role="status" className="space-y-5">
      <span className="sr-only">Loading workspace…</span>
      <div aria-hidden="true" className="h-8 w-2/5 max-w-72 rounded-md bg-line motion-safe:animate-pulse" />
      <div aria-hidden="true" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map(item => <div key={item} className="h-28 rounded-xl border border-line bg-panel p-5">
          <div className="h-3 w-2/5 rounded bg-line motion-safe:animate-pulse" />
          <div className="mt-5 h-6 w-1/3 rounded bg-soft motion-safe:animate-pulse" />
        </div>)}
      </div>
    </div>
  );
}
