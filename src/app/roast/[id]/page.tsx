import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AnalysisCardBadge,
  AnalysisCardContent,
  AnalysisCardDescription,
  AnalysisCardRoot,
  AnalysisCardTitle,
} from "@/components/ui/analysis-card";
import { CodeBlock } from "@/components/ui/code-block";
import { DiffLine } from "@/components/ui/diff-line";
import { ScoreRing } from "@/components/ui/score-ring";
import { getRoastById } from "./utils";

export const metadata = {
  title: "Roast Results | devroast",
  description: "Your code got roasted",
};

const verdictColors: Record<string, string> = {
  critical: "text-accent-red",
  warning: "text-accent-amber",
  good: "text-accent-green",
  needs_serious_help: "text-accent-red",
};

export default async function RoastResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getRoastById(id);

  if (!result) {
    notFound();
  }

  const score = result.score ?? 0;
  const verdict =
    result.analysis.status === "completed"
      ? result.findings.some((f) => f.type === "critical")
        ? "needs_serious_help"
        : result.findings.some((f) => f.type === "warning")
          ? "warning"
          : "good"
      : "needs_serious_help";

  return (
    <main className="max-w-[1440px] mx-auto px-5 md:px-20 py-10 flex flex-col gap-10">
      <section className="flex items-center gap-12">
        <ScoreRing score={score} size="lg" />
        <div className="flex flex-col gap-4 flex-1">
          <div className={`flex items-center gap-2 ${verdictColors[verdict]}`}>
            <span className="w-2 h-2 rounded-full bg-current" />
            <span className="text-[13px] font-medium font-mono">
              verdict: {verdict}
            </span>
          </div>
          <h1 className="text-[20px] font-mono text-text-primary leading-relaxed ">
            {result.analysis.summary || "Analyzing your code..."}
          </h1>
          <div className="flex items-center gap-4 text-[12px] font-mono text-text-tertiary">
            <span>lang: {result.submission.language}</span>
            <span>·</span>
            <span>
              {result.submission.lineCount ||
                result.submission.code.split("\n").length}{" "}
              lines
            </span>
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
        <CodeBlock
          code={result.submission.code}
          language={result.submission.language}
        />
      </section>

      {result.analysis.status === "completed" && result.findings.length > 0 && (
        <>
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {result.findings.map((issue, i) => (
                <AnalysisCardRoot key={`${issue.title}-${i}`}>
                  <AnalysisCardContent>
                    <AnalysisCardBadge variant={issue.type} />
                    <AnalysisCardTitle>{issue.title}</AnalysisCardTitle>
                    <AnalysisCardDescription>
                      {issue.description}
                    </AnalysisCardDescription>
                  </AnalysisCardContent>
                </AnalysisCardRoot>
              ))}
            </div>
          </section>
        </>
      )}

      {result.analysis.status === "completed" && result.diff.length > 0 && (
        <>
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
                {result.diff.map((line, i) => (
                  <DiffLine
                    key={`${line.type}-${line.code.slice(0, 20)}-${i}`}
                    type={line.type}
                    code={line.code}
                  />
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      <div className="h-px bg-border-primary" />

      <section className="flex justify-between items-center">
        <Link
          href="/"
          className="px-4 py-2 text-[12px] text-text-secondary font-mono border border-border-primary hover:bg-neutral-800 transition-colors"
        >
          $ roast_another
        </Link>
      </section>
    </main>
  );
}
