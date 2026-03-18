import { asc, isNotNull } from "drizzle-orm";
import { cacheLife } from "next/cache";
import { db } from "@/db";
import { submissions } from "@/db/schema";
import { baseProcedure, createTRPCRouter } from "../trpc";

// Standalone function for server components to fetch shame leaderboard
export async function getShameLeaderboard() {
  "use cache";
  cacheLife("hourly");

  const results = await db
    .select({
      id: submissions.id,
      code: submissions.code,
      language: submissions.language,
      score: submissions.score,
    })
    .from(submissions)
    .where(isNotNull(submissions.score))
    .orderBy(asc(submissions.score))
    .limit(3);

  return results.map((item, index) => ({
    rank: index + 1,
    score: parseFloat(item.score as string) || 0,
    code: item.code,
    language: item.language,
  }));
}

export async function getLeaderboard() {
  "use cache";
  cacheLife("hourly");

  const results = await db
    .select({
      id: submissions.id,
      code: submissions.code,
      language: submissions.language,
      score: submissions.score,
    })
    .from(submissions)
    .where(isNotNull(submissions.score))
    .orderBy(asc(submissions.score))
    .limit(20);

  return results.map((item, index) => ({
    rank: index + 1,
    score: parseFloat(item.score as string) || 0,
    code: item.code,
    language: item.language,
  }));
}

export const metricsRouter = createTRPCRouter({
  getHomepageMetrics: baseProcedure.query(async () => {
    const [allSubmissions, totalCountResult] = await Promise.all([
      db.select().from(submissions).where(isNotNull(submissions.score)),
      db.select({ count: submissions.id }).from(submissions),
    ]);

    const totalCount = totalCountResult.length;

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

  getShameLeaderboard: baseProcedure.query(async () => {
    return getShameLeaderboard();
  }),

  getLeaderboard: baseProcedure.query(async () => {
    return getLeaderboard();
  }),
});
