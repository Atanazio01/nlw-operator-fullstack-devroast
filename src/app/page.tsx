import { getLeaderboard } from "@/db/queries";
import { HomepageClient } from "./components/home-client";

async function getHomepageData() {
  const leaderboard = await getLeaderboard(3);

  return {
    leaderboard: leaderboard.map((item, index) => ({
      rank: index + 1,
      score: parseFloat(item.score as string) || 0,
      code: item.code,
      language: item.language,
    })),
  };
}

export default async function HomePage() {
  const { leaderboard } = await getHomepageData();

  return <HomepageClient initialLeaderboard={leaderboard} />;
}
