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
import { ScoreRing } from "@/components/ui/score-ring";
import { SuggestedFixBlock } from "@/components/ui/suggested-fix-block";
import { getRoastById } from "./utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getRoastById(id);

  if (!result) {
    return { title: "Roast Not Found" };
  }

  const score = result.score ?? 0;

  return {
    title: `Roast Result: ${score}/10 | devroast`,
    description: result.analysis.summary ?? "Your code got roasted",
    openGraph: {
      title: `Roast Result: ${score}/10`,
      description: result.analysis.summary ?? "Your code got roasted",
      images: [
        {
          url: `/api/og/${id}`,
          width: 1200,
          height: 630,
          alt: `Code roast score: ${score}/10`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `Roast Result: ${score}/10`,
      description: result.analysis.summary ?? "Your code got roasted",
      images: [`/api/og/${id}`],
    },
  };
}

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
              {result.findings.map((issue) => (
                <AnalysisCardRoot key={issue.title}>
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
      {result.analysis.status === "completed" && result.analysis.fixedCode && (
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
            <SuggestedFixBlock
              originalCode={result.submission.code}
              fixedCode={result.analysis.fixedCode}
            />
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
