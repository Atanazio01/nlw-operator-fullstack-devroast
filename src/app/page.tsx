import { getShameLeaderboard } from "@/server/routers/metrics";
import { HomepageClient } from "./components/home-client";

export default async function HomePage() {
  const shameLeaderboardData = await getShameLeaderboard();

  return <HomepageClient shameLeaderboardData={shameLeaderboardData} />;
}
