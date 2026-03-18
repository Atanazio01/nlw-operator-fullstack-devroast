import { getLeaderboard } from "@/server/routers/metrics";
import { LeaderboardClient } from "./components/leaderboard-client";

export const metadata = {
  title: "Shame Leaderboard | devroast",
  description: "The most roasted code on the internet",
};

export default async function LeaderboardPage() {
  const data = await getLeaderboard();

  return (
    <main className="max-w-[1440px] mx-auto px-20 py-10 flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <span className="text-[32px] font-bold font-mono text-accent-green">
            &gt;
          </span>
          <h1 className="text-[28px] font-bold font-mono text-text-primary">
            shame_leaderboard
          </h1>
        </div>
        <p className="text-[14px] font-mono text-text-secondary">
          {"// the most roasted code on the internet"}
        </p>
      </section>

      <LeaderboardClient data={data} />
    </main>
  );
}
