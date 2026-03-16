import { db } from "./index";
import { analyses, findings, submissions } from "./schema";

const seedData = [
  {
    code: "var x = 1;",
    language: "javascript" as const,
    roastMode: false,
    score: "1.2",
  },
  {
    code: "function foo(){return 1;}",
    language: "javascript" as const,
    roastMode: false,
    score: "2.8",
  },
  {
    code: "let y = 'hello world'; console.log(y);",
    language: "javascript" as const,
    roastMode: true,
    score: "3.5",
  },
  {
    code: "const add = (a, b) => a + b;",
    language: "javascript" as const,
    roastMode: false,
    score: "9.8",
  },
  {
    code: "function subtract(a, b) { return a - b; }",
    language: "javascript" as const,
    roastMode: false,
    score: "7.5",
  },
  {
    code: "let multiply = (x, y) => x * y;",
    language: "javascript" as const,
    roastMode: false,
    score: "5.2",
  },
];

async function seed() {
  console.log("Seeding database...");

  for (const submission of seedData) {
    const [newSubmission] = await db
      .insert(submissions)
      .values(submission)
      .returning();

    const [analysis] = await db
      .insert(analyses)
      .values({
        submissionId: newSubmission.id,
        status: "completed",
        summary: "Code analyzed successfully",
        processingTimeMs: 150,
      })
      .returning();

    await db.insert(findings).values([
      {
        analysisId: analysis.id,
        type: "warning",
        title: "Avoid using var",
        description: "Use const or let instead of var for better scoping",
        suggestion: "Replace var with const or let",
      },
    ]);
  }

  console.log("Seeding completed!");
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
