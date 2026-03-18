import { eq } from "drizzle-orm";
import { db } from "@/db";
import { analyses, findings, submissions } from "@/db/schema";

export interface RoastResult {
  submission: {
    id: string;
    code: string;
    language: string;
    roastMode: boolean;
    lineCount: number | null;
  };
  analysis: {
    status: "pending" | "processing" | "completed" | "failed";
    summary: string | null;
    fixedCode: string | null;
  };
  findings: Array<{
    type: "critical" | "warning" | "good" | "needs_serious_help";
    title: string;
    description: string | null;
    suggestion: string | null;
  }>;
  score: number | null;
}

export async function getRoastById(id: string): Promise<RoastResult | null> {
  const [submission] = await db
    .select()
    .from(submissions)
    .where(eq(submissions.id, id));

  if (!submission) return null;

  const [analysis] = await db
    .select()
    .from(analyses)
    .where(eq(analyses.submissionId, submission.id));

  if (!analysis) return null;

  const findingsList = await db
    .select()
    .from(findings)
    .where(eq(findings.analysisId, analysis.id));

  return {
    submission: {
      id: submission.id,
      code: submission.code,
      language: submission.language,
      roastMode: submission.roastMode,
      lineCount: submission.lineCount,
    },
    analysis: {
      status: analysis.status,
      summary: analysis.summary,
      fixedCode: analysis.fixedCode,
    },
    findings: findingsList.map((f) => ({
      type: f.type,
      title: f.title,
      description: f.description,
      suggestion: f.suggestion,
    })),
    score: submission.score ? parseFloat(submission.score as string) : null,
  };
}
