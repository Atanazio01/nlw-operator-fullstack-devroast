# Especificação de Banco de Dados - Drizzle ORM

## Visão Geral

Este documento define a estrutura do banco de dados PostgreSQL para o projeto **devroast** utilizando Drizzle ORM.

## Stack

- **Banco**: PostgreSQL
- **ORM**: Drizzle ORM
- **Infra**: Docker Compose

---

## Enums

### `language`
Linguagens de programação suportadas para análise.

```typescript
export const languageEnum = pgEnum("language", [
  "javascript",
  "typescript",
  "python",
  "java",
  "csharp",
  "go",
  "rust",
  "ruby",
  "php",
  "swift",
  "kotlin",
  "sql",
  "html",
  "css",
]);
```

### `analysis_status`
Status do processamento da análise.

```typescript
export const analysisStatusEnum = pgEnum("analysis_status", [
  "pending",
  "processing",
  "completed",
  "failed",
]);
```

### `finding_type`
Tipo de finding/badge encontrado na análise.

```typescript
export const findingTypeEnum = pgEnum("finding_type", [
  "critical",
  "warning",
  "good",
  "needs_serious_help",
]);
```

---

## Tabelas

### `submissions`

Armazena os códigos submetidos para análise (anônimos no MVP).

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | `uuid` | PK - Identificador único |
| `code` | `text` | Código fonte submetido |
| `language` | `language` | Linguagem do código |
| `roast_mode` | `boolean` | Se modo roast está ativado |
| `score` | `decimal(3,1)` | Nota final (0-10) |
| `created_at` | `timestamp` | Data de criação |

```typescript
export const submissions = pgTable("submissions", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull(),
  language: languageEnum("language").notNull().default("javascript"),
  roastMode: boolean("roast_mode").notNull().default(false),
  score: decimal("score", { precision: 3, scale: 1 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
```

### `analyses`

Armazena as análises completas de cada submissão.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | `uuid` | PK - Identificador único |
| `submission_id` | `uuid` | FK - Referência à submission |
| `status` | `analysis_status` | Status do processamento |
| `summary` | `text` | Resumo textual da análise |
| `processing_time_ms` | `integer` | Tempo de processamento |
| `created_at` | `timestamp` | Data de criação |
| `updated_at` | `timestamp` | Data de atualização |

```typescript
export const analyses = pgTable("analyses", {
  id: uuid("id").primaryKey().defaultRandom(),
  submissionId: uuid("submission_id")
    .references(() => submissions.id, { onDelete: "cascade" })
    .notNull(),
  status: analysisStatusEnum("status").notNull().default("pending"),
  summary: text("summary"),
  processingTimeMs: integer("processing_time_ms"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
```

### `findings`

Armazena os problemas/encontros (badges) encontrados em cada análise.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | `uuid` | PK - Identificador único |
| `analysis_id` | `uuid` | FK - Referência à análise |
| `type` | `finding_type` | Tipo do finding |
| `title` | `varchar(255)` | Título do problema |
| `description` | `text` | Descrição detalhada |
| `line_number` | `integer` | Linha onde foi encontrado (opcional) |
| `suggestion` | `text` | Sugestão de melhoria |
| `created_at` | `timestamp` | Data de criação |

```typescript
export const findings = pgTable("findings", {
  id: uuid("id").primaryKey().defaultRandom(),
  analysisId: uuid("analysis_id")
    .references(() => analyses.id, { onDelete: "cascade" })
    .notNull(),
  type: findingTypeEnum("type").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  lineNumber: integer("line_number"),
  suggestion: text("suggestion"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
```

---

## Relacionamentos

```
submissions (1) ──────< analyses (N)
                          │
                          └──────< findings (N)
```

- **1:N**: `submissions` → `analyses`
- **1:N**: `analyses` → `findings`

---

## Índices

```sql
-- Para leaderboard (ordenação por score)
CREATE INDEX idx_submissions_score ON submissions(score DESC NULLS LAST);

-- Para listar análises de uma submission
CREATE INDEX idx_analyses_submission ON analyses(submission_id);

-- Para listar findings de uma análise
CREATE INDEX idx_findings_analysis ON findings(analysis_id);

-- Para estatísticas (contagem por linguagem)
CREATE INDEX idx_submissions_language ON submissions(language);

-- Para filtrar análises por status
CREATE INDEX idx_analyses_status ON analyses(status);
```

---

## To-Dos para Implementação

### Fase 1: Setup Infraestrutura
- [ ] Configurar Docker Compose com PostgreSQL
- [ ] Criar arquivo `docker-compose.yml` com serviço postgres
- [ ] Configurar variáveis de ambiente (`.env`)
- [ ] Criar script de setup inicial do banco

### Fase 2: Setup Drizzle
- [ ] Instalar dependências: `drizzle-orm`, `drizzle-kit`, `pg`
- [ ] Criar arquivo `drizzle.config.ts`
- [ ] Criar arquivo de conexão `db/index.ts`
- [ ] Definir schemas em `db/schema/index.ts`

### Fase 3: Operações CRUD
- [ ] Criar arquivo `db/queries/submissions.ts`
- [ ] Criar arquivo `db/queries/analyses.ts`
- [ ] Criar arquivo `db/queries/findings.ts`
- [ ] Implementar migrations

### Fase 4: Integração
- [ ] Criar seed para dados iniciais
- [ ] Integrar com a página principal (`page.tsx`)
- [ ] Integrar com leaderboard

---

## Docker Compose (postgres)

```yaml
services:
  postgres:
    image: postgres:16-alpine
    container_name: devroast-db
    environment:
      POSTGRES_USER: devroast
      POSTGRES_PASSWORD: devroast
      POSTGRES_DB: devroast
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

---

## Variáveis de Ambiente

```env
DATABASE_URL=postgresql://devroast:devroast@localhost:5432/devroast
```
