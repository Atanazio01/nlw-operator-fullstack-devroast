import { isNotNull } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { submissions } from "@/db/schema";
import { baseProcedure, createTRPCRouter } from "../trpc";

export const metricsRouter = createTRPCRouter({
  getHomepageMetrics: baseProcedure.query(async () => {
    const allSubmissions = await db
      .select()
      .from(submissions)
      .where(isNotNull(submissions.score));

    const totalCount = allSubmissions.length;

    if (totalCount === 0) {
      return {
        totalCount: 0,
        avgScore: 0,
      };
    }

    const sum = allSubmissions.reduce((acc, sub) => {
      const score = parseFloat(sub.score as string);
      return acc + (isNaN(score) ? 0 : score);
    }, 0);

    const avgScore = sum / totalCount;

    return {
      totalCount,
      avgScore: Math.round(avgScore * 10) / 10,
    };
  }),
});
