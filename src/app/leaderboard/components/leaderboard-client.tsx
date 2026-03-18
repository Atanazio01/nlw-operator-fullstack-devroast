"use client";

import { useState } from "react";
import { CodeBlock } from "@/components/ui/code-block";
import {
  LeaderboardRow,
  LeaderboardRowLanguage,
} from "@/components/ui/leaderboard-row";

interface LeaderboardEntry {
  rank: number;
  score: number;
  code: string;
  language: string;
}

function LeaderboardItem({ entry }: { entry: LeaderboardEntry }) {
  const [expanded, setExpanded] = useState(false);
  const codeLines = entry.code.split("\n");
  const MAX_LINES = 3;
  const needsExpansion = codeLines.length > MAX_LINES;
  const previewCode = codeLines.slice(0, MAX_LINES).join("\n");

  return (
    <div className="border border-border-primary bg-bg-page">
      <LeaderboardRow variant="compact">
        <div className="flex items-center gap-0">
          <span className="text-[13px] text-text-tertiary">#</span>
          <span className="text-[13px] text-accent-amber font-bold">
            {entry.rank}
          </span>
          <span className="text-[13px] text-text-tertiary whitespace-nowrap ml-2">
            score:{" "}
            <span className="text-accent-red font-bold">
              {entry.score.toFixed(1)}
            </span>
          </span>
        </div>
        <LeaderboardRowLanguage>{entry.language}</LeaderboardRowLanguage>
      </LeaderboardRow>
      <div className="border-t border-border-primary">
        {needsExpansion && !expanded ? (
          <CodeBlock
            code={previewCode}
            language={entry.language}
            className="max-h-[100px] overflow-hidden"
          />
        ) : (
          <CodeBlock
            code={entry.code}
            language={entry.language}
            className="max-h-[200px] overflow-auto"
          />
        )}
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

export function LeaderboardClient({ data }: { data: LeaderboardEntry[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="border border-border-primary bg-bg-page p-8 text-center text-text-tertiary font-mono">
        no roasts yet
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {data.map((item) => (
        <LeaderboardItem key={item.rank} entry={item} />
      ))}
    </div>
  );
}
