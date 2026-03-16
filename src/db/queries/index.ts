import { desc, eq, isNotNull } from "drizzle-orm";
import { db } from "../index";
import { analyses, findings, submissions } from "../schema";

export async function createSubmission(data: typeof submissions.$inferInsert) {
  return db.insert(submissions).values(data).returning();
}

export async function getSubmissionById(id: string) {
  return db.select().from(submissions).where(eq(submissions.id, id)).limit(1);
}

export async function getLeaderboard(limit = 10) {
  return db
    .select()
    .from(submissions)
    .where(isNotNull(submissions.score))
    .orderBy(desc(submissions.score))
    .limit(limit);
}

export async function getSubmissionCount() {
  const result = await db.select({ count: submissions.id }).from(submissions);
  return result.length;
}

export async function getAverageScore() {
  const result = await db
    .select()
    .from(submissions)
    .where(isNotNull(submissions.score));

  if (result.length === 0) return 0;

  const sum = result.reduce((acc, sub) => {
    const score = parseFloat(sub.score as string);
    return acc + (isNaN(score) ? 0 : score);
  }, 0);
  return sum / result.length;
}

export async function createAnalysis(data: typeof analyses.$inferInsert) {
  return db.insert(analyses).values(data).returning();
}

export async function getAnalysisById(id: string) {
  return db.select().from(analyses).where(eq(analyses.id, id)).limit(1);
}

export async function getAnalysisBySubmissionId(submissionId: string) {
  return db
    .select()
    .from(analyses)
    .where(eq(analyses.submissionId, submissionId))
    .limit(1);
}

export async function updateAnalysisStatus(
  id: string,
  status: "pending" | "processing" | "completed" | "failed",
  summary?: string,
) {
  return db
    .update(analyses)
    .set({ status, summary, updatedAt: new Date() })
    .where(eq(analyses.id, id))
    .returning();
}

export async function createFinding(data: typeof findings.$inferInsert) {
  return db.insert(findings).values(data).returning();
}

export async function getFindingsByAnalysisId(analysisId: string) {
  return db.select().from(findings).where(eq(findings.analysisId, analysisId));
}
