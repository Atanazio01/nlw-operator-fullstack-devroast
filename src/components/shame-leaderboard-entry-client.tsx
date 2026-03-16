"use client";

import { useState } from "react";
import { CodeBlock } from "@/components/ui/code-block";
import {
  LeaderboardRow,
  LeaderboardRowLanguage,
} from "@/components/ui/leaderboard-row";

interface ShameLeaderboardDataItem {
  rank: number;
  score: number;
  code: string;
  language: string;
}

export function ShameLeaderboardEntryClient({
  item,
  previewCode,
  needsExpansion,
}: {
  item: ShameLeaderboardDataItem;
  previewCode: string;
  needsExpansion: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="border border-border-primary bg-bg-page">
      <LeaderboardRow variant="compact">
        <div className="flex items-center gap-0">
          <span className="text-[13px] text-text-tertiary">#</span>
          <span className="text-[13px] text-accent-amber font-bold">
            {item.rank}
          </span>
          <span className="text-[13px] text-text-tertiary whitespace-nowrap ml-2">
            score:{" "}
            <span className="text-accent-red font-bold">
              {item.score.toFixed(1)}
            </span>
          </span>
        </div>
        <LeaderboardRowLanguage>{item.language}</LeaderboardRowLanguage>
      </LeaderboardRow>
      <div className="border-t border-border-primary bg-bg-page">
        <CodeBlock
          code={expanded ? item.code : previewCode}
          language={item.language}
          className="rounded-none"
        />
      </div>
      {needsExpansion && (
        <div className="flex justify-end px-4 py-2 border-t border-border-primary">
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="text-[11px] text-accent-green hover:text-accent-green/80 font-mono transition-colors"
          >
            {expanded ? "show less" : "show more"}
          </button>
        </div>
      )}
    </div>
  );
}
