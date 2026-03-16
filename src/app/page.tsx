import {
  getAverageScore,
  getLeaderboard,
  getSubmissionCount,
} from "@/db/queries";
import { HomepageClient } from "./components/home-client";

async function getHomepageData() {
  const [leaderboard, totalCount, avgScore] = await Promise.all([
    getLeaderboard(3),
    getSubmissionCount(),
    getAverageScore(),
  ]);

  return {
    leaderboard: leaderboard.map((item, index) => ({
      rank: index + 1,
      score: parseFloat(item.score as string) || 0,
      code: item.code,
      language: item.language,
    })),
    totalCount,
    avgScore,
  };
}

export default async function HomePage() {
  const { leaderboard, totalCount, avgScore } = await getHomepageData();

  return (
    <HomepageClient
      initialLeaderboard={leaderboard}
      initialTotalCount={totalCount}
      initialAvgScore={avgScore}
    />
  );
}
