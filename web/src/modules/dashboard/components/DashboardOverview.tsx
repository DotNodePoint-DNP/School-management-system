"use client";

import { useQuery } from "@tanstack/react-query";
import { ApiClientError } from "@/lib/api/client";
import { overviewSummaries, type OverviewAccess } from "../overview";

function SummaryCard({ summary, userId, scope }: {
  summary: ReturnType<typeof overviewSummaries>[number];
  userId: string;
  scope: string;
}) {
  const query = useQuery({
    queryKey: ["dashboard-overview", userId, scope, summary.key],
    queryFn: summary.load,
    retry: false,
  });
  const accessMessage = query.error instanceof ApiClientError &&
    (query.error.status === 403 || query.error.status === 404) ? query.error.message : null;
  return (
    <article className="rounded-xl border border-line bg-panel p-5">
      <h3 className="font-semibold text-ink">{summary.title}</h3>
      {query.isPending && <p role="status" className="mt-3 text-sm text-muted">Loading summary…</p>}
      {query.isError && (
        <p className="mt-3 text-sm text-muted">
          {accessMessage ?? <>Summary unavailable.{" "}
            <button className="font-semibold text-ink underline" onClick={() => void query.refetch()}>Retry</button>
          </>}
        </p>
      )}
      {query.isSuccess && <>
        {query.data.period && <p className="mt-1 text-xs text-muted">{query.data.period}</p>}
        <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
          {query.data.values.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums text-ink">
                {typeof value === "number" ? value.toLocaleString("en-IN") : value}
              </dd>
            </div>
          ))}
        </dl>
      </>}
    </article>
  );
}

export function DashboardOverview({ userId, roles, permissions }: OverviewAccess & { userId: string }) {
  const summaries = overviewSummaries({ roles, permissions });
  if (!summaries.length) return null;
  const scope = [...permissions].sort().join(",");
  return (
    <section aria-label="Analytics overview" className="mb-7 grid gap-4 sm:grid-cols-2">
      {summaries.map(summary => (
        <SummaryCard key={summary.key} summary={summary} userId={userId} scope={scope} />
      ))}
    </section>
  );
}
