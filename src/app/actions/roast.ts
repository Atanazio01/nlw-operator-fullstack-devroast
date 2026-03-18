"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { analyses, diffs, findings, submissions } from "@/db/schema";
import { analyzeCode } from "@/lib/openrouter";

const MAX_RETRIES = 2;

export async function createRoast(
  code: string,
  roastMode: boolean,
): Promise<{ id: string }> {
  const lineCount = code.split("\n").length;

  const [submission] = await db
    .insert(submissions)
    .values({
      code,
      roastMode,
      lineCount,
    })
    .returning();

  const [analysis] = await db
    .insert(analyses)
    .values({
      submissionId: submission.id,
      status: "processing",
    })
    .returning();

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const result = await analyzeCode(code, roastMode);

      await db.transaction(async (tx) => {
        await tx
          .update(analyses)
          .set({
            status: "completed",
            summary: result.summary,
            updatedAt: new Date(),
          })
          .where(eq(analyses.id, analysis.id));

        await tx
          .update(submissions)
          .set({
            score: result.score.toString(),
          })
          .where(eq(submissions.id, submission.id));

        if (result.findings.length > 0) {
          await tx.insert(findings).values(
            result.findings.map((f) => ({
              analysisId: analysis.id,
              type: f.type,
              title: f.title,
              description: f.description,
              suggestion: f.suggestion,
            })),
          );
        }

        if (result.diff.length > 0) {
          await tx.insert(diffs).values(
            result.diff.map((d) => ({
              analysisId: analysis.id,
              type: d.type,
              code: d.code,
            })),
          );
        }
      });

      return { id: submission.id };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.error(`Attempt ${attempt + 1} failed:`, lastError.message);
    }
  }

  await db
    .update(analyses)
    .set({
      status: "failed",
      updatedAt: new Date(),
    })
    .where(eq(analyses.id, analysis.id));

  throw new Error(
    `Failed to analyze code after ${MAX_RETRIES + 1} attempts: ${lastError?.message}`,
  );
}
