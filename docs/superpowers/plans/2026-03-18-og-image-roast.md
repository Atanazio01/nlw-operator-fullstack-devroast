# OG Image para Roast Results - Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Adicionar OpenGraph image dinâmica para páginas de resultado de roast.

**Architecture:** Takumi ImageResponse (替代 next/og) gera imagem 1200x630 sob demanda via API route. Componente React espelha o design do Pencil.

**Tech Stack:** @takumi-rs/image-response, Next.js 15 App Router, Takumi

---

## Task 1: Instalar dependência Takumi

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Instalar @takumi-rs/image-response**

Run: `pnpm add @takumi-rs/image-response`

---

## Task 2: Configurar next.config.ts

**Files:**
- Modify: `next.config.ts`

- [ ] **Step 1: Adicionar serverExternalPackages**

```typescript
export const config = {
  serverExternalPackages: ["@takumi-rs/core"],
  // ... existing config
};
```

---

## Task 3: Criar componente OgImage

**Files:**
- Create: `src/app/api/og/[id]/OgImage.tsx`

- [ ] **Step 1: Criar componente com estrutura do design**

```tsx
import { fetcher } from "@/lib/utils";

interface OgImageProps {
  score: number;
  verdict: string;
  language: string;
  lineCount: number;
  summary: string;
}

export async function OgImage({
  score,
  verdict,
  language,
  lineCount,
  summary,
}: OgImageProps) {
  return (
    <div
      style={{
        width: 1200,
        height: 630,
        backgroundColor: "#0A0A0A",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 64,
        gap: 28,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span
          style={{
            color: "#10B981",
            fontSize: 24,
            fontWeight: 700,
            fontFamily: "Geist Mono, monospace",
          }}
        >
          &gt;
        </span>
        <span
          style={{
            color: "#FAFAFA",
            fontSize: 20,
            fontFamily: "Geist Mono, monospace",
          }}
        >
          devroast
        </span>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 4,
        }}
      >
        <span
          style={{
            color: "#F59E0B",
            fontSize: 160,
            fontWeight: 900,
            fontFamily: "Geist Mono, monospace",
            lineHeight: 1,
          }}
        >
          {score.toFixed(1)}
        </span>
        <span
          style={{
            color: "#737373",
            fontSize: 56,
            fontFamily: "Geist Mono, monospace",
          }}
        >
          /10
        </span>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <div
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            backgroundColor: "#EF4444",
          }}
        />
        <span
          style={{
            color: "#EF4444",
            fontSize: 20,
            fontFamily: "Geist, sans-serif",
          }}
        >
          {verdict}
        </span>
      </div>

      <span
        style={{
          color: "#737373",
          fontSize: 16,
          fontFamily: "Geist Mono, monospace",
        }}
      >
        lang: {language} · {lineCount} lines
      </span>

      <p
        style={{
          color: "#FAFAFA",
          fontSize: 22,
          textAlign: "center",
          maxWidth: 800,
          fontFamily: "Geist, sans-serif",
          lineHeight: 1.5,
          margin: 0,
        }}
      >
        "{summary.length > 100 ? summary.slice(0, 100) + "..." : summary}"
      </p>
    </div>
  );
}
```

---

## Task 4: Criar API route

**Files:**
- Create: `src/app/api/og/[id]/route.ts`

- [ ] **Step 1: Criar route handler**

```typescript
import { ImageResponse } from "@takumi-rs/image-response";
import { type NextRequest } from "next/server";
import { getRoastById } from "@/app/roast/[id]/utils";
import { OgImage } from "./OgImage";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const result = await getRoastById(id);

  if (!result) {
    return new Response("Not found", { status: 404 });
  }

  const score = result.score ?? 0;
  const verdict =
    result.analysis.status === "completed"
      ? result.findings.some((f) => f.type === "critical")
        ? "needs_serious_help"
        : result.findings.some((f) => f.type === "warning")
          ? "warning"
          : "good"
      : "needs_serious_help";

  const lineCount =
    result.submission.lineCount ??
    result.submission.code.split("\n").length;

  return new ImageResponse(
    <OgImage
      score={score}
      verdict={verdict}
      language={result.submission.language}
      lineCount={lineCount}
      summary={result.analysis.summary ?? "Analyzing your code..."}
    />,
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: "Geist",
          data: await fetch(
            "https://cdn.jsdelivr.net/npm/geist@1.3.1/dist/fonts/geist/Geist-Regular.woff"
          ).then((res) => res.arrayBuffer()),
          style: "normal",
          weight: 400,
        },
        {
          name: "Geist Mono",
          data: await fetch(
            "https://cdn.jsdelivr.net/npm/geist@1.3.1/dist/fonts/geist-mono/GeistMono-Regular.woff"
          ).then((res) => res.arrayBuffer()),
          style: "normal",
          weight: 400,
        },
      ],
      headers: {
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      },
    }
  );
}
```

---

## Task 5: Adicionar meta tags OG no page.tsx

**Files:**
- Modify: `src/app/roast/[id]/page.tsx`

- [ ] **Step 1: Atualizar metadata export**

Localizar o export metadata atual e adicionar openGraph/twitter:

```typescript
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getRoastById(id);
  
  if (!result) {
    return { title: "Roast Not Found" };
  }

  const score = result.score ?? 0;
  
  return {
    title: `Roast Result: ${score}/10 | devroast`,
    description: result.analysis.summary ?? "Your code got roasted",
    openGraph: {
      title: `Roast Result: ${score}/10`,
      description: result.analysis.summary ?? "Your code got roasted",
      images: [
        {
          url: `/api/og/${id}`,
          width: 1200,
          height: 630,
          alt: `Code roast score: ${score}/10`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `Roast Result: ${score}/10`,
      description: result.analysis.summary ?? "Your code got roasted",
      images: [`/api/og/${id}`],
    },
  };
}
```

---

## Task 6: Testar endpoint

- [ ] **Step 1: Iniciar dev server e testar**

Run: `pnpm dev`

- [ ] **Step 2: Verificar imagem no browser**

Acessar: `http://localhost:3000/api/og/[submission-id]`

Verificar no browser se a imagem OG é renderizada corretamente.

---

## Task 7: Commit

- [ ] **Step 1: Commit das mudanças**

```bash
git add src/app/api/og/ package.json next.config.ts src/app/roast/[id]/page.tsx
git commit -m "feat: add OG image generation for roast results"
```
