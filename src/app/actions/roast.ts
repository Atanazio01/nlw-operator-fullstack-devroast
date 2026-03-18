"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { analyses, findings, submissions } from "@/db/schema";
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
      language: "javascript",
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
            fixedCode: result.fixedCode || null,
            updatedAt: new Date(),
          })
          .where(eq(analyses.id, analysis.id));

        const score =
          typeof result.score === "number" &&
          result.score >= 0 &&
          result.score <= 10
            ? result.score.toString()
            : "5.0";

        await tx
          .update(submissions)
          .set({
            score,
          })
          .where(eq(submissions.id, submission.id));

        if (result.findings && result.findings.length > 0) {
          const validFindings = result.findings
            .filter((f) => f.type && f.title && typeof f.title === "string")
            .map((f) => ({
              analysisId: analysis.id,
              type: f.type as "critical" | "warning" | "good",
              title: f.title,
              description: f.description || null,
              suggestion: f.suggestion || null,
            }));

          if (validFindings.length > 0) {
            await tx.insert(findings).values(validFindings);
          }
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
