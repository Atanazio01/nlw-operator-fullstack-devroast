import { createTRPCRouter } from "../trpc";
import { metricsRouter } from "./metrics";

export const appRouter = createTRPCRouter({
  metrics: metricsRouter,
});

export type AppRouter = typeof appRouter;
