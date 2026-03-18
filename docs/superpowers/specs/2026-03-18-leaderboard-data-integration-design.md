# Leaderboard Page - Data Integration Spec

**Date:** 2026-03-18
**Status:** Approved

## Overview

Substituir dados estáticos do leaderboard por dados reais do banco via tRPC.

## Scope

- Backend: Adicionar endpoint tRPC `getLeaderboard` (limit 20)
- Frontend: Converter page.tsx para Server Component com query direta

## Implementation Details

### Backend

**File:** `src/server/routers/metrics.ts`

Adicionar ao final do arquivo:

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

getLeaderboard: baseProcedure.query(async () => {
  return getLeaderboard();
})
```

**Nota:** A função `getLeaderboard` segue o mesmo padrão de `getShameLeaderboard`, apenas alterando o limit de 3 para 20.

### Frontend

**File:** `src/app/leaderboard/page.tsx`

1. Importar `getLeaderboard`
2. Fetchar dados no Server Component
3. Remover `STATIC_ENTRIES`, `TOTAL_SUBMISSIONS`, `AVG_SCORE`
4. Passar dados para novo Client Component

**New Client Component:** `src/app/leaderboard/components/leaderboard-client.tsx`

```typescript
"use client"

import { useState } from "react"
import { CodeBlock } from "@/components/ui/code-block"
import { LeaderboardRow, LeaderboardRowLanguage } from "@/components/ui/leaderboard-row"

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
          <span className="text-[13px] text-accent-amber font-bold">{entry.rank}</span>
          <span className="text-[13px] text-text-tertiary whitespace-nowrap ml-2">
            score: <span className="text-accent-red font-bold">{entry.score.toFixed(1)}</span>
          </span>
        </div>
        <LeaderboardRowLanguage>{entry.language}</LeaderboardRowLanguage>
      </LeaderboardRow>
      <div className="border-t border-border-primary">
        {needsExpansion && !expanded ? (
          <CodeBlock code={previewCode} language={entry.language} className="max-h-[100px] overflow-hidden" />
        ) : (
          <CodeBlock code={entry.code} language={entry.language} className="max-h-[200px] overflow-auto" />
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

**Updated page.tsx:**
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
          <span className="text-[32px] font-bold font-mono text-accent-green">&gt;</span>
          <h1 className="text-[28px] font-bold font-mono text-text-primary">shame_leaderboard</h1>
        </div>
        <p className="text-[14px] font-mono text-text-secondary">{"// the most roasted code on the internet"}</p>
      </section>

      <LeaderboardClient data={data} />
    </main>
  )
}
```

### Componente Reutilizado

`ShameLeaderboardItem` em `src/components/shame-leaderboard.tsx`:
- Já tem collapsible (show more/less)
- Já tem syntax highlight via Shiki
- Já formata rank e score corretamente

## Data Shape

```typescript
interface LeaderboardEntry {
  rank: number;
  score: number;
  code: string;
  language: string;
}
```

## Success Criteria

- [ ] 20 entradas carregadas do banco
- [ ] Ordenadas por score ASC (menor score = pior = rank 1)
- [ ] Collapsible funcional em cada entry
- [ ] Syntax highlight com Shiki
- [ ] Sem dados estáticos
