import Link from "next/link";
import {
  AnalysisCardBadge,
  AnalysisCardContent,
  AnalysisCardDescription,
  AnalysisCardRoot,
  AnalysisCardTitle,
} from "@/components/ui/analysis-card";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { DiffLine } from "@/components/ui/diff-line";
import { ScoreRing } from "@/components/ui/score-ring";

export const metadata = {
  title: "Roast Results | devroast",
  description: "Your code got roasted",
};

const STATIC_ROAST_RESULT = {
  score: 3.5,
  verdict: "needs_serious_help",
  roastTitle:
    '"this code looks like it was written during a power outage... in 2005."',
  language: "javascript",
  lines: 7,
  code: `function calculateTotal(items) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    total += items[i].price;
  }
  return total;
}`,
  issues: [
    {
      badge: "critical" as const,
      title: "using var instead of const/let",
      description:
        "the var keyword is function-scoped rather than block-scoped, which can lead to unexpected behavior and bugs.",
    },
    {
      badge: "warning" as const,
      title: "avoid using console.log in production",
      description:
        "console statements should be removed or replaced with proper logging in production environments.",
    },
    {
      badge: "good" as const,
      title: "great use of arrow functions",
      description:
        "concise and modern syntax using arrow functions for better readability.",
    },
    {
      badge: "critical" as const,
      title: "missing error handling",
      description:
        "this function does not handle edge cases like null or undefined inputs.",
    },
  ],
  diff: [
    { type: "context" as const, code: "function calculateTotal(items) {" },
    { type: "removed" as const, code: "  let total = 0;" },
    {
      type: "removed" as const,
      code: "  for (let i = 0; i < items.length; i++) {",
    },
    { type: "removed" as const, code: "    total += items[i].price;" },
    { type: "removed" as const, code: "  }" },
    {
      type: "added" as const,
      code: "  const total = items.reduce((sum, item) => sum + (item.price || 0), 0);",
    },
    { type: "context" as const, code: "  return total;" },
    { type: "context" as const, code: "}" },
  ],
};

const verdictColors: Record<string, string> = {
  critical: "text-accent-red",
  warning: "text-accent-amber",
  good: "text-accent-green",
  needs_serious_help: "text-accent-red",
};

export default function RoastResultPage() {
  const result = STATIC_ROAST_RESULT;

  return (
    <main className="max-w-[1440px] mx-auto px-20 py-10 flex flex-col gap-10">
      <nav className="flex items-center justify-between h-14 border-b border-border-primary">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-accent-green font-mono">
            &gt;
          </span>
          <span className="text-[18px] font-medium text-text-primary font-mono">
            devroast
          </span>
        </Link>
        <Link
          href="/leaderboard"
          className="text-[13px] text-text-secondary font-mono hover:text-text-primary transition-colors"
        >
          leaderboard
        </Link>
      </nav>

      <section className="flex items-center gap-12">
        <ScoreRing score={result.score} size="lg" />
        <div className="flex flex-col gap-4 flex-1">
          <div
            className={`flex items-center gap-2 ${verdictColors[result.verdict]}`}
          >
            <span className="w-2 h-2 rounded-full bg-current" />
            <span className="text-[13px] font-medium font-mono">
              verdict: {result.verdict}
            </span>
          </div>
          <h1 className="text-[20px] font-mono text-text-primary leading-relaxed max-w-lg">
            {result.roastTitle}
          </h1>
          <div className="flex items-center gap-4 text-[12px] font-mono text-text-tertiary">
            <span>lang: {result.language}</span>
            <span>·</span>
            <span>{result.lines} lines</span>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <Button size="small" variant="outline">
              share
            </Button>
          </div>
        </div>
      </section>

      <div className="h-px bg-border-primary" />

      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <span className="text-[14px] font-bold text-accent-green font-mono">
            {"//"}
          </span>
          <span className="text-[14px] font-bold text-text-primary font-mono">
            your_submission
          </span>
        </div>
        <CodeBlock code={result.code} language={result.language} />
      </section>

      <div className="h-px bg-border-primary" />

      <section className="flex flex-col gap-6">
        <div className="flex items-center gap-2">
          <span className="text-[14px] font-bold text-accent-green font-mono">
            {"//"}
          </span>
          <span className="text-[14px] font-bold text-text-primary font-mono">
            detailed_analysis
          </span>
        </div>
        <div className="grid grid-cols-2 gap-5">
          {result.issues.map((issue) => (
            <AnalysisCardRoot key={issue.title}>
              <AnalysisCardContent>
                <AnalysisCardBadge variant={issue.badge} />
                <AnalysisCardTitle>{issue.title}</AnalysisCardTitle>
                <AnalysisCardDescription>
                  {issue.description}
                </AnalysisCardDescription>
              </AnalysisCardContent>
            </AnalysisCardRoot>
          ))}
        </div>
      </section>

      <div className="h-px bg-border-primary" />

      <section className="flex flex-col gap-6">
        <div className="flex items-center gap-2">
          <span className="text-[14px] font-bold text-accent-green font-mono">
            {"//"}
          </span>
          <span className="text-[14px] font-bold text-text-primary font-mono">
            suggested_fix
          </span>
        </div>
        <div className="border border-border-primary bg-bg-input">
          <div className="h-10 px-4 flex items-center border-b border-border-primary">
            <span className="text-[12px] font-mono text-text-secondary">
              your_code.ts → improved_code.ts
            </span>
          </div>
          <div className="flex flex-col">
            {result.diff.map((line) => (
              <DiffLine
                key={`${line.type}-${line.code.slice(0, 10)}`}
                type={line.type}
                code={line.code}
              />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
