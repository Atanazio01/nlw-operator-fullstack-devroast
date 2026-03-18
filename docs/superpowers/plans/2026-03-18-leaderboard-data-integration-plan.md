# Leaderboard Data Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Substituir dados estáticos do leaderboard por dados reais do banco via tRPC, exibindo 20 entradas ordenadas por score.

**Architecture:** Server Component fetcha dados diretamente do banco via função standalone, passa para Client Component que gerencia estado de collapsible.

**Tech Stack:** Next.js App Router, tRPC, Drizzle ORM, Shiki

---

## Task 1: Adicionar getLeaderboard no Backend

**Files:**
- Modify: `src/server/routers/metrics.ts`

- [ ] **Step 1: Ler arquivo atual**

Ler `/home/mddev/rocketseat/nlw-operator/devroast/src/server/routers/metrics.ts` para ver estrutura existente.

- [ ] **Step 2: Adicionar função getLeaderboard**

Adicionar após `getShameLeaderboard` (linha 26):

```typescript
export async function getLeaderboard() {
  const results = await db
    .select({
      id: submissions.id,
      code: submissions.code,
      language: submissions.language,
      score: submissions.score,
    })
    .from(submissions)
    .where(isNotNull(submissions.score))
    .orderBy(asc(submissions.score))
    .limit(20);

  return results.map((item, index) => ({
    rank: index + 1,
    score: parseFloat(item.score as string) || 0,
    code: item.code,
    language: item.language,
  }));
}
```

- [ ] **Step 3: Adicionar tRPC query endpoint**

Adicionar no router `metricsRouter`:

```typescript
getLeaderboard: baseProcedure.query(async () => {
  return getLeaderboard();
}),
```

- [ ] **Step 4: Commit**

```bash
git add src/server/routers/metrics.ts
git commit -m "feat(leaderboard): add getLeaderboard tRPC endpoint"
```

---

## Task 2: Criar LeaderboardClient Component

**Files:**
- Create: `src/app/leaderboard/components/leaderboard-client.tsx`

- [ ] **Step 1: Criar diretório components**

```bash
mkdir -p src/app/leaderboard/components
```

- [ ] **Step 2: Criar LeaderboardClient component**

```typescript
"use client"

import { useState } from "react"
import { CodeBlock } from "@/components/ui/code-block"
import {
  LeaderboardRow,
  LeaderboardRowLanguage,
} from "@/components/ui/leaderboard-row"

interface LeaderboardEntry {
  rank: number
  score: number
  code: string
  language: string
}

function LeaderboardItem({ entry }: { entry: LeaderboardEntry }) {
  const [expanded, setExpanded] = useState(false)
  const codeLines = entry.code.split("\n")
  const MAX_LINES = 3
  const needsExpansion = codeLines.length > MAX_LINES
  const previewCode = codeLines.slice(0, MAX_LINES).join("\n")

  return (
    <div className="border border-border-primary bg-bg-page">
      <LeaderboardRow variant="compact">
        <div className="flex items-center gap-0">
          <span className="text-[13px] text-text-tertiary">#</span>
          <span className="text-[13px] text-accent-amber font-bold">
            {entry.rank}
          </span>
          <span className="text-[13px] text-text-tertiary whitespace-nowrap ml-2">
            score:{" "}
            <span className="text-accent-red font-bold">
              {entry.score.toFixed(1)}
            </span>
          </span>
        </div>
        <LeaderboardRowLanguage>{entry.language}</LeaderboardRowLanguage>
      </LeaderboardRow>
      <div className="border-t border-border-primary">
        {needsExpansion && !expanded ? (
          <CodeBlock
            code={previewCode}
            language={entry.language}
            className="max-h-[100px] overflow-hidden"
          />
        ) : (
          <CodeBlock
            code={entry.code}
            language={entry.language}
            className="max-h-[200px] overflow-auto"
          />
        )}
      </div>
      {needsExpansion && (
        <div className="flex justify-end px-4 py-2 border-t border-border-primary">
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="text-[11px] text-accent-green hover:text-accent-green/80 font-mono transition-colors"
          >
            {expanded ? "show less" : "show more"}
          </button>
        </div>
      )}
    </div>
  )
}

export function LeaderboardClient({ data }: { data: LeaderboardEntry[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="border border-border-primary bg-bg-page p-8 text-center text-text-tertiary font-mono">
        no roasts yet
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      {data.map((item) => (
        <LeaderboardItem key={item.rank} entry={item} />
      ))}
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add src/app/leaderboard/components/leaderboard-client.tsx
git commit -m "feat(leaderboard): add LeaderboardClient component with collapsible"
```

---

## Task 3: Atualizar Leaderboard Page

**Files:**
- Modify: `src/app/leaderboard/page.tsx`

- [ ] **Step 1: Substituir conteúdo do page.tsx**

Substituir todo o conteúdo por:

```typescript
import { getLeaderboard } from "@/server/routers/metrics"
import { LeaderboardClient } from "./components/leaderboard-client"

export const metadata = {
  title: "Shame Leaderboard | devroast",
  description: "The most roasted code on the internet",
}

export default async function LeaderboardPage() {
  const data = await getLeaderboard()

  return (
    <main className="max-w-[1440px] mx-auto px-20 py-10 flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <span className="text-[32px] font-bold font-mono text-accent-green">
            &gt;
          </span>
          <h1 className="text-[28px] font-bold font-mono text-text-primary">
            shame_leaderboard
          </h1>
        </div>
        <p className="text-[14px] font-mono text-text-secondary">
          {"// the most roasted code on the internet"}
        </p>
      </section>

      <LeaderboardClient data={data} />
    </main>
  )
}
```

- [ ] **Step 2: Verificar build**

```bash
pnpm build
```

Esperado: Build completa sem erros.

- [ ] **Step 3: Commit**

```bash
git add src/app/leaderboard/page.tsx
git commit -m "feat(leaderboard): connect to real data via getLeaderboard"
```

---

## Verification

Após implementação, verificar:
1. `/leaderboard` exibe 20 entradas do banco
2. Cada entry tem collapsible (show more/less) quando código > 3 linhas
3. Syntax highlighting funcionando
4. Scores ordenados ASC (menor score = rank 1)
