# Create Roast Feature Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Permitir que usuários enviem código para análise de IA via OpenRouter, com redirect para página de resultado.

**Architecture:** Server Action processa código, salva no banco, retorna ID para redirect. Página `/roast/[id]` busca dados e exibe resultado.

**Tech Stack:** Next.js 15, OpenRouter, Server Actions, Drizzle ORM

---

## Task 1: Atualizar Schema do Banco

**Files:**
- Modify: `src/db/schema/index.ts`

- [ ] **Step 1: Ler arquivo atual**

Ler `/home/mddev/rocketseat/nlw-operator/devroast/src/db/schema/index.ts`

- [ ] **Step 2: Adicionar diffTypeEnum**

Adicionar após `findingTypeEnum`:

```typescript
export const diffTypeEnum = pgEnum("diff_type", [
  "removed",
  "added",
  "context",
]);
```

- [ ] **Step 3: Adicionar tabela diffs**

Adicionar após `findings`:

```typescript
export const diffs = pgTable("diffs", {
  id: uuid("id").primaryKey().defaultRandom(),
  analysisId: uuid("analysis_id")
    .references(() => analyses.id, { onDelete: "cascade" })
    .notNull(),
  type: diffTypeEnum("type").notNull(),
  code: text("code").notNull(),
});
```

- [ ] **Step 4: Adicionar lineCount em submissions**

Modificar `submissions`:

```typescript
export const submissions = pgTable("submissions", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull(),
  language: languageEnum("language").notNull().default("javascript"),
  roastMode: boolean("roast_mode").notNull().default(false),
  score: decimal("score", { precision: 3, scale: 1 }),
  lineCount: integer("line_count"),  // ADD THIS
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
```

- [ ] **Step 5: Commit**

```bash
git add src/db/schema/index.ts
git commit -m "feat(schema): add diffs table and lineCount field"
```

---

## Task 2: Criar Client OpenRouter

**Files:**
- Create: `src/lib/openrouter.ts`

- [ ] **Step 1: Criar arquivo com cliente OpenRouter**

```typescript
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

const BASE_SYSTEM_PROMPT = `You are an expert code reviewer analyzing code for devroast.
Analyze the submitted code and provide a detailed review.
Return your response as a JSON object with this exact structure:
{
  "score": number (0-10, lower is worse),
  "verdict": "critical" | "warning" | "good" | "needs_serious_help",
  "summary": string (a short, catchy title/headline for the roast),
  "findings": array of {
    "type": "critical" | "warning" | "good",
    "title": string,
    "description": string,
    "suggestion": string (optional)
  },
  "diff": array of {
    "type": "removed" | "added" | "context",
    "code": string
  }
}

Be thorough, specific, and constructive in your analysis.`;

const ROAST_MODE_SYSTEM_PROMPT = `You are a SARCASTIC and HARSH code reviewer for devroast.
Your job is to roast terrible code with humor and sarcasm.
Make the user feel bad about their code choices while still being technically accurate.
Return your response as a JSON object with this exact structure:
{
  "score": number (0-10, lower is worse, most code deserves 0-4),
  "verdict": "critical" | "warning" | "good" | "needs_serious_help",
  "summary": string (a sarcastic, funny headline about the code),
  "findings": array of {
    "type": "critical" | "warning" | "good",
    "title": string (make these funny and insulting),
    "description": string,
    "suggestion": string (optional, roast them on how to fix it)
  },
  "diff": array of {
    "type": "removed" | "added" | "context",
    "code": string
  }
}

Be brutally honest, sarcastic, and entertaining.`;

export interface RoastAnalysis {
  score: number;
  verdict: "critical" | "warning" | "good" | "needs_serious_help";
  summary: string;
  findings: Array<{
    type: "critical" | "warning" | "good";
    title: string;
    description: string;
    suggestion?: string;
  }>;
  diff: Array<{
    type: "removed" | "added" | "context";
    code: string;
  }>;
}

export async function analyzeCode(code: string, roastMode: boolean): Promise<RoastAnalysis> {
  const systemPrompt = roastMode ? ROAST_MODE_SYSTEM_PROMPT : BASE_SYSTEM_PROMPT;

  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "anthropic/claude-3-haiku",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: code },
      ],
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenRouter API error: ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  
  if (!content) {
    throw new Error("No response content from OpenRouter");
  }

  return JSON.parse(content) as RoastAnalysis;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/lib/openrouter.ts
git commit -m "feat(openrouter): add OpenRouter client for code analysis"
```

---

## Task 3: Criar Server Action

**Files:**
- Create: `src/app/actions/roast.ts`

- [ ] **Step 1: Criar Server Action**

```typescript
"use server"

import { db } from "@/db";
import { submissions, analyses, findings, diffs } from "@/db/schema";
import { analyzeCode } from "@/lib/openrouter";
import { eq } from "drizzle-orm";

const MAX_RETRIES = 2;

export async function createRoast(code: string, roastMode: boolean): Promise<{ id: string }> {
  const lineCount = code.split("\n").length;

  const [submission] = await db.insert(submissions).values({
    code,
    roastMode,
    lineCount,
  }).returning();

  const [analysis] = await db.insert(analyses).values({
    submissionId: submission.id,
    status: "processing",
  }).returning();

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const result = await analyzeCode(code, roastMode);

      await db.update(analyses)
        .set({ 
          status: "completed",
          summary: result.summary,
          updatedAt: new Date(),
        })
        .where(eq(analyses.id, analysis.id));

      await db.update(submissions)
        .set({ 
          score: result.score.toString(),
        })
        .where(eq(submissions.id, submission.id));

      if (result.findings.length > 0) {
        await db.insert(findings).values(
          result.findings.map((f) => ({
            analysisId: analysis.id,
            type: f.type,
            title: f.title,
            description: f.description,
            suggestion: f.suggestion,
          }))
        );
      }

      if (result.diff.length > 0) {
        await db.insert(diffs).values(
          result.diff.map((d) => ({
            analysisId: analysis.id,
            type: d.type,
            code: d.code,
          }))
        );
      }

      return { id: submission.id };

    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.error(`Attempt ${attempt + 1} failed:`, lastError.message);
    }
  }

  await db.update(analyses)
    .set({ 
      status: "failed",
      updatedAt: new Date(),
    })
    .where(eq(analyses.id, analysis.id));

  throw new Error(`Failed to analyze code after ${MAX_RETRIES + 1} attempts: ${lastError?.message}`);
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/actions/roast.ts
git commit -m "feat(roast): add createRoast server action"
```

---

## Task 4: Atualizar Homepage para chamar Server Action

**Files:**
- Modify: `src/components/ui/toggle.tsx`
- Modify: `src/app/components/home-client.tsx`

- [ ] **Step 1: Ler arquivo atual**

Ler `/home/mddev/rocketseat/nlw-operator/devroast/src/components/ui/toggle.tsx`

- [ ] **Step 2: Modificar Toggle para suportar modo controlado**

Substituir conteúdo do arquivo:

```typescript
"use client";

import * as TogglePrimitive from "@radix-ui/react-toggle";
import * as React from "react";

import { cn } from "@/lib/utils";

export interface ToggleProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root>,
    "pressed" | "onPressedChange"
  > {
  label: string;
  pressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
}

const Toggle = React.forwardRef<
  React.ElementRef<typeof TogglePrimitive.Root>,
  ToggleProps
>(({ className, label, pressed: controlledPressed, onPressedChange, defaultPressed = false, ...props }, ref) => {
  const [internalPressed, setInternalPressed] = React.useState(defaultPressed);
  const pressed = controlledPressed ?? internalPressed;
  
  const handlePressedChange = (newPressed: boolean) => {
    if (controlledPressed === undefined) {
      setInternalPressed(newPressed);
    }
    onPressedChange?.(newPressed);
  };

  return (
    <div className="font-mono inline-flex items-center gap-3 text-sm">
      <TogglePrimitive.Root
        ref={ref}
        pressed={pressed}
        onPressedChange={handlePressedChange}
        className="track relative h-[22px] w-[40px] cursor-pointer rounded-full bg-neutral-800 p-[3px] transition-colors hover:bg-neutral-700 data-[state=on]:bg-accent-green data-[state=on]:hover:bg-accent-green/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        {...props}
      >
        <span
          className={cn(
            "block h-4 w-4 rounded-full bg-neutral-400 transition-transform will-change-transform",
            pressed ? "translate-x-[18px] bg-bg-page" : "translate-x-0",
          )}
        />
      </TogglePrimitive.Root>
      <span
        className={cn(
          "text-[12px] transition-colors",
          pressed ? "text-accent-green" : "text-text-secondary",
        )}
      >
        {label}
      </span>
    </div>
  );
});
Toggle.displayName = "Toggle";

export { Toggle };
```

- [ ] **Step 3: Modificar HomepageClient**

Substituir o conteúdo do arquivo:

```typescript
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Metrics } from "@/components/metrics";
import { ShameLeaderboard } from "@/components/shame-leaderboard";
import { Button } from "@/components/ui/button";
import { CodeEditor } from "@/components/ui/code-editor";
import { Toggle } from "@/components/ui/toggle";
import { createRoast } from "@/app/actions/roast";

interface HomepageClientProps {
  shameLeaderboardData: {
    rank: number;
    score: number;
    code: string;
    language: string;
  }[];
}

export function HomepageClient({ shameLeaderboardData }: HomepageClientProps) {
  const [code, setCode] = useState("");
  const [roastMode, setRoastMode] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const MAX_CODE_LENGTH = 2000;
  const isOverLimit = code.length > MAX_CODE_LENGTH;

  const handleSubmit = () => {
    if (!code.trim() || isOverLimit) return;

    startTransition(async () => {
      try {
        const result = await createRoast(code, roastMode);
        router.push(`/roast/${result.id}`);
      } catch (error) {
        console.error("Failed to create roast:", error);
        alert("Failed to analyze code. Please try again.");
      }
    });
  };

  return (
    <main className="max-w-360 mx-auto px-8 py-4 flex flex-col items-center gap-3">
      <div className="flex flex-col gap-1 items-start">
        <h1 className="flex items-center gap-2 text-[24px] font-bold font-mono">
          <span className="text-accent-green">&gt;</span>
          <span className="text-text-primary">
            paste your code. get roasted
          </span>
        </h1>
        <p className="text-[12px] text-text-secondary font-mono pl-6">
          {
            "// drop your code below and we'll rate it — brutally honest or full roast mode"
          }
        </p>
      </div>

      <CodeEditor value={code} onChange={setCode} maxLength={MAX_CODE_LENGTH} />

      <div className="w-full max-w-140 flex items-center justify-between">
        <Toggle 
          label="roast mode" 
          pressed={roastMode} 
          onPressedChange={setRoastMode} 
        />
        <Button 
          size="small" 
          disabled={!code.trim() || isOverLimit || isPending}
          onClick={handleSubmit}
        >
          {isPending ? "roasting..." : "roast_my_code"}
        </Button>
      </div>

      <Metrics />

      <ShameLeaderboard data={shameLeaderboardData} />
    </main>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/ui/toggle.tsx src/app/components/home-client.tsx
git commit -m "feat(homepage): connect createRoast action to submit button"
```

---

## Task 5: Atualizar Página de Resultado

**Files:**
- Modify: `src/app/roast/[id]/page.tsx`

- [ ] **Step 1: Ler arquivo atual**

Ler `/home/mddev/rocketseat/nlw-operator/devroast/src/app/roast/[id]/page.tsx`

- [ ] **Step 2: Criar função para buscar dados do roast**

Criar `src/app/roast/[id]/utils.ts`:

```typescript
import { db } from "@/db";
import { submissions, analyses, findings, diffs } from "@/db/schema";
import { eq } from "drizzle-orm";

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
    type: "critical" | "warning" | "good";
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
```

- [ ] **Step 3: Substituir página por Server Component**

Substituir todo o conteúdo de `src/app/roast/[id]/page.tsx`:

```typescript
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
import { getRoastById } from "../utils";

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
  const verdict = result.analysis.status === "completed" 
    ? (result.findings.some(f => f.type === "critical") 
        ? "needs_serious_help" 
        : result.findings.some(f => f.type === "warning")
          ? "warning"
          : "good")
    : "needs_serious_help";

  return (
    <main className="max-w-[1440px] mx-auto px-5 md:px-20 py-10 flex flex-col gap-10">
      <section className="flex items-center gap-12">
        <ScoreRing score={score} size="lg" />
        <div className="flex flex-col gap-4 flex-1">
          <div
            className={`flex items-center gap-2 ${verdictColors[verdict]}`}
          >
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
            <span>{result.submission.lineCount || result.submission.code.split("\n").length} lines</span>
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
        <CodeBlock code={result.submission.code} language={result.submission.language} />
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
                <AnalysisCardRoot key={i}>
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
                    key={i}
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
```

- [ ] **Step 4: Commit**

```bash
git add src/app/roast/[id]/utils.ts src/app/roast/[id]/page.tsx
git commit -m "feat(roast): connect result page to database"
```

---

## Task 6: Criar Loading State

**Files:**
- Create: `src/app/roast/[id]/loading.tsx`

- [ ] **Step 1: Criar skeleton**

```typescript
export default function Loading() {
  return (
    <main className="max-w-[1440px] mx-auto px-5 md:px-20 py-10 flex flex-col gap-10">
      <section className="flex items-center gap-12 animate-pulse">
        <div className="w-32 h-32 rounded-full bg-neutral-800" />
        <div className="flex flex-col gap-4 flex-1">
          <div className="h-4 w-48 bg-neutral-800 rounded" />
          <div className="h-8 w-3/4 bg-neutral-800 rounded" />
          <div className="h-4 w-32 bg-neutral-800 rounded" />
        </div>
      </section>

      <div className="h-px bg-border-primary" />

      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <div className="h-5 w-20 bg-neutral-800 rounded" />
        </div>
        <div className="h-48 bg-neutral-800 rounded" />
      </section>

      <div className="h-px bg-border-primary" />

      <section className="flex flex-col gap-6">
        <div className="flex items-center gap-2">
          <div className="h-5 w-32 bg-neutral-800 rounded" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-neutral-800 rounded border border-border-primary" />
          ))}
        </div>
      </section>

      <div className="h-px bg-border-primary" />

      <section className="flex flex-col gap-6">
        <div className="flex items-center gap-2">
          <div className="h-5 w-28 bg-neutral-800 rounded" />
        </div>
        <div className="h-48 bg-neutral-800 rounded border border-border-primary" />
      </section>
    </main>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/roast/[id]/loading.tsx
git commit -m "feat(roast): add loading skeleton for result page"
```

---

## Verification

Após implementar todas as tarefas:
1. Testar submit de código na homepage
2. Verificar redirect para `/roast/[id]`
3. Verificar que análise é salva no banco
4. Verificar que resultado é exibido corretamente
5. Testar toggle de roast mode
6. Verificar retry em caso de falha da API
