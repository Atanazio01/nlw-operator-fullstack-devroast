# AGENTS.md - Padrões do Projeto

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
3. **Compound Components** - para componentes com partes internas (AnalysisCard, LeaderboardRow)
4. **forwardRef** - para permitir ref ao elemento DOM
5. **Extender props nativas** - via HTMLAttributes

### Estrutura de Arquivos
```
src/
├── app/                    # Next.js App Router
├── components/ui/          # Componentes reutilizáveis
│   ├── button.tsx
│   ├── analysis-card.tsx   # Compound component
│   ├── leaderboard-row.tsx # Compound component
│   └── ...
└── lib/                    # Utilitários
    └── utils.ts            # cn() function
```

## Commit Messages
Usar Conventional Commits:
- `feat:`, `fix:`, `docs:`, `refactor:`, etc.
