# Create Roast Feature - Design Spec

**Date:** 2026-03-18
**Status:** Approved

## Overview

Permitir que usuários enviem código para análise de IA, com opção de "roast mode" para resultados sarcásticos.

## Requirements

- Submit código via homepage
- Redirecionar para `/roast/[id]` após processamento
- Detecção automática de linguagem
- Score gerado pela IA
- `roastMode` muda prompt para modo sarcástico
- **Não implementar share por agora**

## Architecture

### Flow

```
User (Homepage)
    │
    ▼ POST (Server Action)
/api/roast
    │
    ├── 1. Save submission
    ├── 2. Call OpenRouter
    ├── 3. Save analysis + findings + score
    └── 4. Return redirect /roast/[id]

/roast/[id]
    │
    ├── Fetch from DB
    ├── If not completed → loading skeleton
    └── If completed → display result
```

### Tech Stack

- OpenRouter for AI analysis
- Server Actions
- Drizzle ORM
- Next.js 15

## Implementation Details

### 1. Server Action

**File:** `src/app/actions/roast.ts`

```typescript
"use server"

import { redirect } from "next/navigation"

interface RoastResponse {
  score: number
  verdict: "critical" | "warning" | "good" | "needs_serious_help"
  summary: string
  findings: Array<{
    type: "critical" | "warning" | "good"
    title: string
    description: string
    suggestion?: string
  }>
  diff: Array<{
    type: "removed" | "added" | "context"
    code: string
  }>
}

export async function createRoast(code: string, roastMode: boolean): Promise<{ id: string }> {
  // 1. Save submission to DB
  // 2. Call OpenRouter API (with retry logic)
  // 3. Process AI response
  // 4. Save analysis + findings + diffs
  // 5. Return { id } for client redirect
  
  // Error handling:
  // - Retry OpenRouter call up to 2 times on failure
  // - On final failure, update analysis status to "failed"
  // - Throw error to show user-friendly message
}
```

### 2. OpenRouter Integration

**File:** `src/lib/openrouter.ts`

```typescript
const ROAST_SYSTEM_PROMPT = `You are a code reviewer for devroast...
Analyze the code and return a JSON response...`

const ROAST_MODE_SYSTEM_PROMPT = `You are a sarcastic code reviewer...
Make harsh, funny comments about the code...`

interface OpenRouterResponse {
  score: number
  verdict: string
  summary: string
  findings: Finding[]
  diff: DiffLine[]
}
```

### 3. Database Updates

**Files:** `src/db/schema/index.ts`

Add new table for diff lines:

```typescript
export const diffTypeEnum = pgEnum("diff_type", [
  "removed",
  "added", 
  "context",
]);

export const diffs = pgTable("diffs", {
  id: uuid("id").primaryKey().defaultRandom(),
  analysisId: uuid("analysis_id")
    .references(() => analyses.id, { onDelete: "cascade" })
    .notNull(),
  type: diffTypeEnum("type").notNull(),
  code: text("code").notNull(),
});
```

Add `lineCount` to submissions table:

```typescript
export const submissions = pgTable("submissions", {
  // ... existing fields
  lineCount: integer("line_count"),  // add this
});
```

### 4. Homepage Integration

**File:** `src/app/components/home-client.tsx`

Changes:
- Button calls `createRoast(code, roastMode)` Server Action
- Pass result `id` to router for redirect

### 5. Roast Result Page

**File:** `src/app/roast/[id]/page.tsx`

Changes:
- Convert to Server Component
- Fetch data from DB using `id` param
- Check `analysis.status`:
  - If `pending|processing`: show loading skeleton
  - If `completed`: display result
  - If `failed`: show error state
- Remove static data
- Keep UI structure
- **Remove share button** (out of scope)

### 6. Loading State

**File:** `src/app/roast/[id]/loading.tsx`

Create skeleton matching the roast result page structure.

## Data Models

### AI Response Structure

```typescript
interface RoastResult {
  score: number        // 0-10
  verdict: "critical" | "warning" | "good" | "needs_serious_help"  // overall rating
  summary: string      // Roast title/headline
  findings: Array<{
    type: "critical" | "warning" | "good"  // finding severity
    title: string
    description: string
    suggestion?: string
  }>
  diff: Array<{
    type: "removed" | "added" | "context"
    code: string
  }>
}
```

## Success Criteria

- [ ] User can submit code from homepage
- [ ] After submit, redirected to `/roast/[id]`
- [ ] AI analyzes code via OpenRouter
- [ ] Results saved to database (submission, analysis, findings, diffs)
- [ ] Result page displays score, verdict, summary, findings, diff
- [ ] `roastMode` toggle changes AI personality to sarcastic
- [ ] Language auto-detected
- [ ] Loading state shown while processing
- [ ] Share button removed (out of scope)
- [ ] Error handling with retry logic
- [ ] `lines` count saved and displayed

## Out of Scope

- Share roast feature
- Pagination
- Multiple file uploads
- Custom language selection
- Rate limiting
