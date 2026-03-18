import { eq } from "drizzle-orm";
import { db } from "@/db";
import { analyses, diffs, findings, submissions } from "@/db/schema";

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
  };
  findings: Array<{
    type: "critical" | "warning" | "good" | "needs_serious_help";
    title: string;
    description: string | null;
    suggestion: string | null;
  }>;
  diff: Array<{
    type: "removed" | "added" | "context";
    code: string;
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

  const diffList = await db
    .select()
    .from(diffs)
    .where(eq(diffs.analysisId, analysis.id));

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
    },
    findings: findingsList.map((f) => ({
      type: f.type,
      title: f.title,
      description: f.description,
      suggestion: f.suggestion,
    })),
    diff: diffList.map((d) => ({
      type: d.type,
      code: d.code,
    })),
    score: submission.score ? parseFloat(submission.score as string) : null,
  };
}
