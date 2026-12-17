"use client";

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ApiClientError } from "@/lib/api/client";

function reportServiceInterruption(error: Error) {
  if (error instanceof ApiClientError && [502, 503, 504].includes(error.status)) {
    toast.error("The school service is temporarily unavailable. Please try again shortly.", {
      id: "school-service-interruption",
    });
  }
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({ onError: reportServiceInterruption }),
        mutationCache: new MutationCache({ onError: reportServiceInterruption }),
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
