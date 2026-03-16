"use client";

import Link from "next/link";
import {
  LeaderboardRow,
  LeaderboardRowCode,
  LeaderboardRowLanguage,
  LeaderboardRowRank,
  LeaderboardRowScore,
} from "@/components/ui/leaderboard-row";
import { trpc } from "@/trpc/react";

export function ShameLeaderboardSkeleton() {
  return (
    <div className="w-full border border-border-primary">
      <div className="flex items-center h-10 px-5 border-b border-border-primary bg-bg-surface">
        <span className="w-12 text-[12px] text-text-tertiary font-mono">
          rank
        </span>
        <span className="w-17.5 text-[12px] text-text-tertiary font-mono">
          score
        </span>
        <span className="flex-1 text-[12px] text-text-tertiary font-mono">
          code
        </span>
        <span className="w-24 text-[12px] text-text-tertiary font-mono">
          lang
        </span>
      </div>

      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex items-center h-12 px-5 border-b border-border-primary bg-bg-page animate-pulse"
        >
          <span className="w-12 text-[12px] font-mono">
            <span className="inline-block w-6 h-4 bg-neutral-800 rounded" />
          </span>
          <span className="w-17.5 text-[12px] font-mono">
            <span className="inline-block w-10 h-4 bg-neutral-800 rounded" />
          </span>
          <span className="flex-1 text-[12px] font-mono">
            <span className="inline-block w-32 h-4 bg-neutral-800 rounded" />
          </span>
          <span className="w-24 text-[12px] font-mono">
            <span className="inline-block w-12 h-4 bg-neutral-800 rounded" />
          </span>
        </div>
      ))}
    </div>
  );
}

export function ShameLeaderboard() {
  const { data } = trpc.metrics.getShameLeaderboard.useQuery();

  if (!data || data.length === 0) {
    return (
      <div className="w-full border border-border-primary">
        <div className="flex items-center h-10 px-5 border-b border-border-primary bg-bg-surface">
          <span className="w-12 text-[12px] text-text-tertiary font-mono">
            rank
          </span>
          <span className="w-17.5 text-[12px] text-text-tertiary font-mono">
            score
          </span>
          <span className="flex-1 text-[12px] text-text-tertiary font-mono">
            code
          </span>
          <span className="w-24 text-[12px] text-text-tertiary font-mono">
            lang
          </span>
        </div>
        <div className="flex items-center justify-center h-24 text-[12px] text-text-tertiary font-mono">
          no roasts yet
        </div>
      </div>
    );
  }

  return (
    <div className="w-full border border-border-primary">
      <div className="flex items-center h-10 px-5 border-b border-border-primary bg-bg-surface">
        <span className="w-12 text-[12px] text-text-tertiary font-mono">
          rank
        </span>
        <span className="w-17.5 text-[12px] text-text-tertiary font-mono">
          score
        </span>
        <span className="flex-1 text-[12px] text-text-tertiary font-mono">
          code
        </span>
        <span className="w-24 text-[12px] text-text-tertiary font-mono">
          lang
        </span>
      </div>

      {data.map((item) => (
        <LeaderboardRow key={item.rank}>
          <LeaderboardRowRank>#{item.rank}</LeaderboardRowRank>
          <LeaderboardRowScore>{item.score.toFixed(1)}</LeaderboardRowScore>
          <LeaderboardRowCode>{item.code}</LeaderboardRowCode>
          <LeaderboardRowLanguage>{item.language}</LeaderboardRowLanguage>
        </LeaderboardRow>
      ))}
    </div>
  );
}

export function ShameLeaderboardWithSuspense() {
  return (
    <section className="w-full max-w-180 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[14px] font-bold text-accent-green font-mono">
            {"//"}
          </span>
          <span className="text-[14px] font-bold text-text-primary font-mono">
            shame_leaderboard
          </span>
        </div>
        <Link
          href="/leaderboard"
          className="px-3 py-1.5 text-[12px] text-text-secondary font-mono border border-border-primary hover:bg-neutral-800 transition-colors"
        >
          $ view_all &gt;&gt;
        </Link>
      </div>

      <p className="text-[13px] text-text-tertiary font-mono">
        {"// the worst code on the internet, ranked by shame"}
      </p>

      <ShameLeaderboard />

      <p className="text-center text-[11px] text-text-tertiary font-mono py-2">
        showing top 3 ·{" "}
        <Link
          href="/leaderboard"
          className="text-text-secondary hover:text-text-primary transition-colors"
        >
          view full leaderboard &gt;&gt;
        </Link>
      </p>
    </section>
  );
}
