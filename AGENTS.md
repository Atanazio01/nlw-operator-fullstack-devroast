# AGENTS.md - Padrões do Projeto

## Idioma
**SEMPRE responder em português brasileiro (pt-BR)** - O usuário solicitou explicitamente.

## Stack
- Next.js 15 (App Router)
- React 19
- Tailwind CSS v4
- TypeScript
- Biome (linting)

## Cores (Tailwind Variables)
```css
--color-bg-page: #0A0A0A
--color-bg-input: #171717
--color-bg-surface: #0D0D0D
--color-accent-green: #10B981
--color-accent-red: #EF4444
--color-accent-amber: #F59E0B
--color-text-primary: #FAFAFA
--color-text-secondary: #A3A3A3
--color-text-tertiary: #525252
--color-border-primary: #262626
--color-syn-operator: #A3A3A3
```

## Fontes
- Mono: JetBrains Mono (--font-mono)
- Sans: Sistema (padrão)

## Componentes UI
Pasta: `src/components/ui/`

### Padrões Obrigatórios
1. **Named exports** - nunca default exports
2. **cva** - para variantes (não usar twMerge manualmente)
3. **Compound Components** - para componentes com partes internas
4. **forwardRef** - para permitir ref ao elemento DOM
5. **Extender props nativas** - via HTMLAttributes

### Estrutura de Arquivos
```
src/
├── app/                    # Next.js App Router
├── components/ui/          # Componentes reutilizáveis
└── lib/                   # Utilitários
```

## Commit Messages
Usar Conventional Commits:
- `feat:`, `fix:`, `docs:`, `refactor:`, etc.

## API & Data Fetching

### tRPC
Pasta: `src/server/` (backend) e `src/trpc/` (frontend/shared)

### Estrutura tRPC
```
src/
├── server/
│   ├── index.ts       # Context creation
│   ├── trpc.ts        # Base tRPC configuration
│   └── routers/       # Route handlers
│       ├── index.ts   # Main app router
│       └── metrics.ts # Metrics router example
├── trpc/
│   ├── server.ts      # Caller for Server Components
│   └── react.tsx      # React Provider (TRPCProvider)
└── app/api/trpc/[trpc]/
    └── route.ts       # API handler
```

### Padrões tRPC
- Usar `createHydrationHelpers` ou `createCaller` para Server Components
- Queries para leitura (ex: `getHomepageMetrics`)
- Provider configurado no `layout.tsx` raiz

### Queries Paralelas
Sempre que possível, executar múltiplas queries em paralelo usando `Promise.all`:

```typescript
// ✅ Bom - executa em paralelo
const [users, posts] = await Promise.all([
  db.select().from(usersTable),
  db.select().from(postsTable),
]);

// ❌ Ruim - executa sequencialmente
const users = await db.select().from(usersTable);
const posts = await db.select().from(postsTable);
```

### Client vs Server Components
- **Server Components**: Queries diretas ao banco ou via tRPC caller
- **Client Components** (`"use client"`): Queries via `trpc.*.useQuery()` do TanStack Query
- Evitarfetching em Server Components com useEffect - usar Client Components

## Animações

### Number Flow
Usar `@number-flow/react` (NÃO o pacote `number-flow` vanilla).

```bash
pnpm add @number-flow/react
```

### Uso
```tsx
import NumberFlow from "@number-flow/react";

<NumberFlow
  value={data?.value ?? 0}
  transformTiming={{ duration: 400, easing: "ease-out" }}
/>
```

### Loading States
- Para componentes que carregam dados via client query (tRPC/TanStack Query):
  - **preferencial**: Mostrar valor inicial (0 ou placeholder) e deixar a animação do número tratar a transição quando dados carregarem
  - **evitar**: Skeletons/Suspense para dados numéricos que serão animados
  - Suspense ainda pode ser usado para carregamento de UI complexa, mas não é necessário para métricas com animação
