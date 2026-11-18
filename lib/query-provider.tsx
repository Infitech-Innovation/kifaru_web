"use client";

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { isCancel } from "axios";
import dynamic from "next/dynamic";
import { ReactNode, useState } from "react";
import { toast, Toaster } from "sonner";
import { getApiErrorMessage } from "@/lib/api-error";

const ReactQueryDevtools = dynamic(
  () =>
    import("@tanstack/react-query-devtools").then(
      (mod) => mod.ReactQueryDevtools,
    ),
  { ssr: false },
);

export default function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (isCancel(error)) return;
        toast.error("Unable to load data", {
          id: `query-error:${query.queryHash}`,
          description: getApiErrorMessage(error),
          duration: 10000,
        });
      },
      onSuccess: (_data, query) => toast.dismiss(`query-error:${query.queryHash}`),
    }),
    mutationCache: new MutationCache({
      onSuccess: (_data, _variables, _result, mutation) => {
        const message = mutation.meta?.adminSuccessMessage;
        if (typeof window !== "undefined" && window.location.pathname.startsWith("/admin") && typeof message === "string") {
          toast.success(message);
        }
      },
      onError: (error, _variables, _result, mutation) => {
        if (isCancel(error)) return;
        toast.error("Unable to complete request", {
          id: `mutation-error:${mutation.mutationId}`,
          description: getApiErrorMessage(error),
          duration: 10000,
        });
      },
    }),
  }));

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster richColors closeButton position="top-right" />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
