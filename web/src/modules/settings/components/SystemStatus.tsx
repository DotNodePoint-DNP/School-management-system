"use client";

import { useQuery } from "@tanstack/react-query";
import { createApiClient } from "@/lib/api/client";

export function SystemStatus() {
  const check = useQuery({
    queryKey: ["health"],
    queryFn: async ({ signal }) => {
      const health = await createApiClient().get<{ status: string }>("/health", { signal, cache: "no-store" });
      if (health?.status !== "ok") throw new Error("The service returned an unexpected response.");
      return health;
    },
    retry: false,
    networkMode: "always",
    refetchOnMount: "always",
  });
  return (
    <section className="max-w-lg space-y-3 rounded-xl border border-line bg-panel p-5">
      <h2 className="text-lg font-semibold text-ink">School API and database</h2>
      <p role="status" className="text-sm text-ink">
        {check.isFetching ? "Checking availability…" : check.isSuccess
          ? "The API responded and connected to the database."
          : "Service check failed. " + (check.error?.message ?? "Please try again.")}
      </p>
      <button type="button" className="rounded text-sm font-semibold text-teal underline"
        disabled={check.isFetching} onClick={() => void check.refetch()}>
        Check again
      </button>
    </section>
  );
}
