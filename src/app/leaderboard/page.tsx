import { CodeBlock } from "@/components/ui/code-block";
import {
  LeaderboardRow,
  LeaderboardRowLanguage,
} from "@/components/ui/leaderboard-row";

const STATIC_ENTRIES = [
  {
    rank: 1,
    score: 1.2,
    language: "javascript",
    code: `function solve() {
  return "42";
}`,
    submittedAt: "2 hours ago",
  },
  {
    rank: 2,
    score: 2.1,
    language: "python",
    code: `def solve():
    return 42`,
    submittedAt: "5 hours ago",
  },
  {
    rank: 3,
    score: 2.8,
    language: "typescript",
    code: `const solve = (): number => {
  return 42;
};`,
    submittedAt: "1 day ago",
  },
  {
    rank: 4,
    score: 3.5,
    language: "rust",
    code: `fn solve() -> i32 {
    42
}`,
    submittedAt: "2 days ago",
  },
  {
    rank: 5,
    score: 4.1,
    language: "go",
    code: `func solve() int {
    return 42
}`,
    submittedAt: "3 days ago",
  },
];

const TOTAL_SUBMISSIONS = 2847;
const AVG_SCORE = "4.2/10";

export const metadata = {
  title: "Shame Leaderboard | devroast",
  description: "The most roasted code on the internet",
};

function LeaderboardEntry({
  entry,
}: {
  entry: (typeof STATIC_ENTRIES)[number];
}) {
  const codeLines = entry.code.split("\n").slice(0, 5).join("\n");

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
        <CodeBlock code={codeLines} language={entry.language} />
      </div>
    </div>
  );
}

export default function LeaderboardPage() {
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
        <div className="flex items-center gap-2 text-[12px] font-mono text-text-tertiary">
          <span>{TOTAL_SUBMISSIONS.toLocaleString()} submissions</span>
          <span>·</span>
          <span>avg score: {AVG_SCORE}</span>
        </div>
      </section>

      <section className="flex flex-col gap-5">
        {STATIC_ENTRIES.map((entry) => (
          <LeaderboardEntry key={entry.rank} entry={entry} />
        ))}
      </section>
    </main>
  );
}
