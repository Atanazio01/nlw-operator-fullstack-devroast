# Especificação: OG Image para Roast Results

## Pesquisa

### Alternativas Consideradas

| Abordagem | Prós | Contras | Decisão |
|-----------|------|---------|---------|
| Sob demanda | Simples, sempre atualizado, sem storage extra | Latência por requisição | **Escolhida** |
| Prégeração | Rápido para servir | Requer job, storage, invalidação | Descartada |
| Híbrido | Cache persistente | Complexidade desnecessária para 1 link | Descartada |

### Biblioteca: Takumi vs next/og

- Takumi é mais rápido (~50-100ms vs ~200-500ms)
- API idêntica ao next/og (ImageResponse)
- Migration direta: `next/og` → `@takumi-rs/image-response`

## Implementação

### Arquivos

1. `src/app/api/og/[id]/route.ts` — Handler GET que gera imagem
2. `src/app/api/og/[id]/OgImage.tsx` — Componente React para renderização
3. `src/app/roast/[id]/page.tsx` — Adicionar meta tags OG

### Componente OgImage

Estrutura baseada no design do Pencil (frame `4J5QT`, 1200x630):

```tsx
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
  {/* Logo Row */}
  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
    <span style={{ color: "#10B981", fontSize: 24, fontWeight: 700 }}>&gt;</span>
    <span style={{ color: "#FAFAFA", fontSize: 20 }}>devroast</span>
  </div>

  {/* Score Row */}
  <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
    <span style={{ color: "#F59E0B", fontSize: 160, fontWeight: 900 }}>
      {score}
    </span>
    <span style={{ color: "#737373", fontSize: 56 }}>/10</span>
  </div>

  {/* Verdict Row */}
  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
    <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#EF4444" }} />
    <span style={{ color: "#EF4444", fontSize: 20 }}>{verdict}</span>
  </div>

  {/* Lang Info */}
  <span style={{ color: "#737373", fontSize: 16, fontFamily: "Geist Mono" }}>
    lang: {language} · {lineCount} lines
  </span>

  {/* Roast Quote */}
  <p style={{
    color: "#FAFAFA",
    fontSize: 22,
    textAlign: "center",
    maxWidth: 800,
  }}>
    "{summary}"
  </p>
</div>
```

### API Route

```typescript
import { ImageResponse } from "@takumi-rs/image-response";
import { getRoastById } from "@/app/roast/[id]/utils";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const result = await getRoastById(params.id);
  
  if (!result) {
    return new Response("Not found", { status: 404 });
  }

  const score = result.score ?? 0;
  const verdict = /* lógica de verdict */;

  return new ImageResponse(
    <OgImage
      score={score}
      verdict={verdict}
      language={result.submission.language}
      lineCount={result.submission.lineCount ?? result.submission.code.split("\n").length}
      summary={result.analysis.summary ?? "Analyzing..."}
    />,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Geist", data: await fetchGeist(), style: "normal", weight: 400 },
        { name: "Geist Mono", data: await fetchGeistMono(), style: "normal", weight: 400 },
      ],
    }
  );
}
```

### Meta Tags

Em `src/app/roast/[id]/page.tsx`, exportar:

```typescript
export const metadata = {
  openGraph: {
    title: `Roast Result: ${score}/10`,
    description: summary,
    images: [{ url: `/api/og/${id}`, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    images: [`/api/og/${id}`],
  },
};
```

## TODO

- [ ] Instalar `@takumi-rs/image-response`
- [ ] Configurar `serverExternalPackages` no next.config.ts
- [ ] Criar `src/app/api/og/[id]/OgImage.tsx`
- [ ] Criar `src/app/api/og/[id]/route.ts`
- [ ] Adicionar meta tags OG no page.tsx
- [ ] Testar com `curl` ou browser

## Referências

- [Takumi Image Response](https://takumi.kane.tw/docs/migration/image-response)
- [OG Image Best Practices](https://ogp.me/)
- [Twitter Card Validator](https://cards-dev.twitter.com/validator)
