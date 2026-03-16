"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { CodeEditor } from "@/components/ui/code-editor";
import {
  LeaderboardRow,
  LeaderboardRowCode,
  LeaderboardRowLanguage,
  LeaderboardRowRank,
  LeaderboardRowScore,
} from "@/components/ui/leaderboard-row";
import { Toggle } from "@/components/ui/toggle";

interface HomepageClientProps {
  initialLeaderboard: {
    rank: number;
    score: number;
    code: string;
    language: string;
  }[];
  initialTotalCount: number;
  initialAvgScore: number;
}

export function HomepageClient({
  initialLeaderboard,
  initialTotalCount,
  initialAvgScore,
}: HomepageClientProps) {
  const [code, setCode] = useState("");
  const MAX_CODE_LENGTH = 2000;
  const isOverLimit = code.length > MAX_CODE_LENGTH;
  const leaderboardData = initialLeaderboard;
  const totalCount = initialTotalCount;
  const avgScore = initialAvgScore;

  return (
    <main className="max-w-360 mx-auto px-8 py-4 flex flex-col items-center gap-3">
      <div className="flex flex-col gap-1 items-start">
        <h1 className="flex items-center gap-2 text-[24px] font-bold font-mono">
          <span className="text-accent-green">&gt;</span>
          <span className="text-text-primary">
            paste your code. get roasted.
          </span>
        </h1>
        <p className="text-[12px] text-text-secondary font-mono pl-6">
          {
            "// drop your code below and we'll rate it — brutally honest or full roast mode"
          }
        </p>
      </div>

      <CodeEditor value={code} onChange={setCode} maxLength={MAX_CODE_LENGTH} />

      <div className="w-full max-w-140 flex items-center justify-between">
        <Toggle label="roast mode" />
        <Button size="small" disabled={!code.trim() || isOverLimit}>
          roast_my_code
        </Button>
      </div>

      <div className="flex justify-center gap-4 text-[11px] text-text-tertiary font-mono">
        <span>{totalCount} codes roasted</span>
        <span>·</span>
        <span>avg score: {avgScore.toFixed(1)}/10</span>
      </div>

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

          {leaderboardData.map((item) => (
            <LeaderboardRow key={item.rank}>
              <LeaderboardRowRank>#{item.rank}</LeaderboardRowRank>
              <LeaderboardRowScore>{item.score.toFixed(1)}</LeaderboardRowScore>
              <LeaderboardRowCode>{item.code}</LeaderboardRowCode>
              <LeaderboardRowLanguage>{item.language}</LeaderboardRowLanguage>
            </LeaderboardRow>
          ))}
        </div>

        <p className="text-center text-[11px] text-text-tertiary font-mono py-2">
          showing top 3 of {totalCount} ·{" "}
          <Link
            href="/leaderboard"
            className="text-text-secondary hover:text-text-primary transition-colors"
          >
            view full leaderboard &gt;&gt;
          </Link>
        </p>
      </section>
    </main>
  );
}
