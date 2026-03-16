import Link from "next/link";
import { CodeBlock } from "@/components/ui/code-block";
import {
  LeaderboardRow,
  LeaderboardRowLanguage,
  LeaderboardRowRank,
  LeaderboardRowScore,
} from "@/components/ui/leaderboard-row";
import { ShameLeaderboardEntryClient } from "./shame-leaderboard-entry-client";

export function ShameLeaderboardSkeleton() {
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

      <div className="flex flex-col gap-2">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="border border-border-primary bg-bg-page animate-pulse"
          >
            <div className="flex items-center px-5 py-3 gap-3">
              <span className="w-12 text-[13px] font-mono text-text-tertiary">
                #{i}
              </span>
              <span className="w-16 text-[13px] font-mono text-text-tertiary">
                0.0
              </span>
              <span className="flex-1 h-10 bg-neutral-800 rounded" />
              <span className="w-20 text-[12px] font-mono text-text-tertiary">
                javascript
              </span>
            </div>
            <div className="border-t border-border-primary bg-bg-page">
              <div className="h-20 bg-neutral-800" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

interface ShameLeaderboardDataItem {
  rank: number;
  score: number;
  code: string;
  language: string;
}

interface ShameLeaderboardProps {
  data: ShameLeaderboardDataItem[];
}

// Server-side component that uses CodeBlock (async is fine for Server Components)
export async function ShameLeaderboard({ data }: ShameLeaderboardProps) {
  if (!data || data.length === 0) {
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

        <div className="border border-border-primary bg-bg-page p-8 text-center text-text-tertiary font-mono">
          no roasts yet
        </div>
      </section>
    );
  }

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

      <div className="flex flex-col gap-2">
        {data.map((item) => (
          <ShameLeaderboardEntry key={item.rank} item={item} />
        ))}
      </div>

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

// Server Component for individual entry - can use CodeBlock (async)
async function ShameLeaderboardEntry({
  item,
}: {
  item: ShameLeaderboardDataItem;
}) {
  const codeLines = item.code.split("\n");
  const MAX_LINES = 3;
  const needsExpansion = codeLines.length > MAX_LINES;
  const previewCode = codeLines.slice(0, MAX_LINES).join("\n");

  return (
    <ShameLeaderboardEntryClient
      item={item}
      previewCode={previewCode}
      needsExpansion={needsExpansion}
    />
  );
}

// Client component for collapsible behavior
// "use client" - must be at top, so we use a separate file
