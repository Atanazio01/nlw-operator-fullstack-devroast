import "server-only";

import { QueryClient } from "@tanstack/react-query";
import { cache } from "react";
import { createTRPCContext } from "@/server";
import { appRouter } from "@/server/routers";

const makeQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 1000,
      },
    },
  });

export const getQueryClient = cache(makeQueryClient);

export async function getMetrics() {
  const ctx = await createTRPCContext();
  const caller = appRouter.createCaller(ctx);
  return caller.metrics.getHomepageMetrics();
}
