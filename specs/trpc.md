# Especificação de Implementação - tRPC

## Visão Geral

Este documento define a estrutura e implementação do **tRPC** como camada de API/typesafe para o projeto devroast.

## Stack

- **tRPC**: v11 (ou latest)
- **TanStack Query**: v5
- **Next.js**: 15 (App Router)
- **Zod**: Para validação de inputs

## Estrutura de Arquivos

```
src/
├── app/
│   └── api/
│       └── trpc/
│           └── [trpc]/
│               └── route.ts     # API Handler
├── server/
│   ├── index.ts                # Context & initialization
│   ├── trpc.ts                # tRPC base configuration
│   └── routers/
│       ├── index.ts            # Main router
│       ├── submissions.ts      # Submissions router
│       └── analyses.ts         # Analyses router
├── trpc/
│   ├── client.ts              # Client configuration (server components)
│   ├── server.ts              # Server-only client
│   └── react.tsx              # React Query provider
└── app/
    └── layout.tsx             # Wrap with tRPC provider
```

---

## 1. Instalação de Dependências

```bash
pnpm add @trpc/server @trpc/client @trpc/react-query @tanstack/react-query zod
pnpm add -D @trpc/tests
```

---

## 2. Configuração do Servidor

### 2.1 Context (`src/server/index.ts`)

```typescript
import { cache } from 'react';

export const createTRPCContext = cache(async () => {
  return {
    // Adicionar context futuro (auth, DB, etc)
    db: null, // will be added later
  };
});
```

### 2.2 tRPC Base (`src/server/trpc.ts`)

```typescript
import { initTRPC } from '@trpc/server';
import { createTRPCContext } from './index';

const t = initTRPC.create();

export const createTRPCRouter = t.router;
export const createCallerFactory = t.createCallerFactory;
export const baseProcedure = t.procedure;
```

---

## 3. Routers

### 3.1 Submissions Router (`src/server/routers/submissions.ts`)

```typescript
import { z } from 'zod';
import { createTRPCRouter, baseProcedure } from '../trpc';

export const submissionsRouter = createTRPCRouter({
  create: baseProcedure
    .input(z.object({
      code: z.string().min(1).max(2000),
      language: z.enum(['javascript', 'typescript', 'python', ...]),
      roastMode: z.boolean().default(false),
    }))
    .mutation(async ({ input, ctx }) => {
      // Implementar criação
    }),

  getById: baseProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ input, ctx }) => {
      // Implementar busca por ID
    }),

  getLeaderboard: baseProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(10),
    }).optional())
    .query(async ({ input, ctx }) => {
      // Implementar leaderboard
    }),
});
```

### 3.2 Analyses Router (`src/server/routers/analyses.ts`)

```typescript
import { z } from 'zod';
import { createTRPCRouter, baseProcedure } from '../trpc';

export const analysesRouter = createTRPCRouter({
  create: baseProcedure
    .input(z.object({
      submissionId: z.string().uuid(),
    }))
    .mutation(async ({ input, ctx }) => {
      // Implementar criação de análise
    }),

  getBySubmissionId: baseProcedure
    .input(z.object({ submissionId: z.string().uuid() }))
    .query(async ({ input, ctx }) => {
      // Implementar busca de análise por submission
    }),
});
```

### 3.3 Main Router (`src/server/routers/index.ts`)

```typescript
import { createTRPCRouter } from '../trpc';
import { submissionsRouter } from './submissions';
import { analysesRouter } from './analyses';

export const appRouter = createTRPCRouter({
  submissions: submissionsRouter,
  analyses: analysesRouter,
});

export type AppRouter = typeof appRouter;
```

---

## 4. API Handler (`src/app/api/trpc/[trpc]/route.ts`)

```typescript
import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { appRouter } from '@/server/routers';
import { createTRPCContext } from '@/server';

const handler = (req: Request) =>
  fetchRequestHandler({
    endpoint: '/api/trpc',
    req,
    router: appRouter,
    createContext: () => createTRPCContext(),
  });

export { handler as GET, handler as POST };
```

---

## 5. Configuração Client (Server Components)

### 5.1 Query Client (`src/trpc/server.ts`)

```typescript
import 'server-only';

import { createTRPCOptionsProxy } from '@trpc/tanstack-react-query';
import { cache } from 'react';
import { createTRPCContext } from '@/server';
import { appRouter } from '@/server/routers';

const makeQueryClient = () => {
  // Configure seu QueryClient aqui
  return {}; // implementação futura
};

export const getQueryClient = cache(makeQueryClient);

export const trpc = createTRPCOptionsProxy({
  ctx: createTRPCContext,
  router: appRouter,
  queryClient: getQueryClient,
});
```

---

## 6. Provider React (`src/trpc/react.tsx`)

```typescript
'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { createTRPCReact } from '@trpc/react-query';
import { useState } from 'react';
import type { AppRouter } from '@/server/routers';

export const trpc = createTRPCReact<AppRouter>();

function getBaseUrl() {
  if (typeof window !== 'undefined') return '';
  return `http://localhost:${process.env.PORT ?? 3000}`;
}

export function TRPCProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  const [trpcClient] = useState(() =>
    trpc.createClient({
      links: [
        httpBatchLink({
          url: `${getBaseUrl()}/api/trpc`,
        }),
      ],
    })
  );

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </trpc.Provider>
  );
}
```

---

## 7. Integração com Next.js

### 7.1 Root Layout (`src/app/layout.tsx`)

```typescript
import { TRPCProvider } from '@/trpc/react';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <TRPCProvider>
          {children}
        </TRPCProvider>
      </body>
    </html>
  );
}
```

---

## 8. Uso em Server Components

### 8.1 Prefetch com Hydration (`src/app/page.tsx`)

```typescript
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getQueryClient, trpc } from '@/trpc/server';
import { HomepageClient } from './components/home-client';

export default async function HomePage() {
  const queryClient = getQueryClient();
  
  void queryClient.prefetchQuery(
    trpc.submissions.getLeaderboard.queryOptions({ limit: 3 })
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomepageClient />
    </HydrationBoundary>
  );
}
```

### 8.2 Uso no Client Component

```typescript
'use client';

import { trpc } from '@/trpc/react';

export function MyComponent() {
  const { data, isLoading } = trpc.submissions.getLeaderboard.useQuery({ limit: 3 });
  
  if (isLoading) return <div>Loading...</div>;
  
  return <div>{data?.map(...)}</div>;
}
```

---

## 9. To-Dos para Implementação

### Fase 1: Setup Inicial
- [ ] Instalar dependências do tRPC
- [ ] Criar estrutura de diretórios
- [ ] Configurar context e base tRPC
- [ ] Criar API route handler

### Fase 2: Routers
- [ ] Implementar submissions router
- [ ] Implementar analyses router
- [ ] Criar main router

### Fase 3: Client Setup
- [ ] Configurar trpc client (server components)
- [ ] Configurar React provider
- [ ] Integrar com RootLayout

### Fase 4: Integração UI
- [ ] Refatorar homepage para usar tRPC
- [ ] Refatorar leaderboard para usar tRPC
- [ ] Adicionar mutations para submissions

---

## Referências

- [tRPC with Server Components](https://trpc.io/docs/client/tanstack-react-query/server-components)
- [tRPC Setup](https://trpc.io/docs/client/tanstack-react-query/setup)
- [tRPC Next.js Adapter](https://trpc.io/docs/server/adapters/nextjs)
