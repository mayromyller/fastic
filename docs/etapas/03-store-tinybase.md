# Etapa 03 — Store TinyBase + Persistência

## Objetivo

Implementar a camada de dados completa: schema de tipos, store TinyBase com persistência em SQLite, queries de agrupamento mensal, cálculo de streak, e seed dos 6 protocolos padrão.

## Pré-requisitos

- [ ] Etapa 01 concluída → `01-setup-expo.md`

## Arquivos a criar/modificar

| Arquivo                | Ação  | Descrição                                                                    |
| ---------------------- | ----- | ---------------------------------------------------------------------------- |
| `src/store/schema.ts`  | Criar | Types: ProtocolRow, SessionRow, SessionStatus, ProtocolAccent, ProtocolLevel |
| `src/store/store.ts`   | Criar | createStore + createExpoSqlitePersister + initStore()                        |
| `src/store/seed.ts`    | Criar | Array com os 6 protocolos padrão                                             |
| `src/store/queries.ts` | Criar | Query `sessionsByMonth` com monthKey derivado                                |
| `src/store/streak.ts`  | Criar | Função pura `calculateStreak()`                                              |

## Implementação

### 1. Schema de tipos

```ts
// src/store/schema.ts
export type ProtocolAccent = "indigo" | "orange" | "teal" | "muted";
export type ProtocolLevel =
  | "iniciante"
  | "intermediario"
  | "avancado"
  | "guerreiro"
  | "monge"
  | "personalizado";

export interface ProtocolRow {
  label: string;
  levelLabel: string;
  level: ProtocolLevel;
  fastHours: number;
  eatHours: number | null;
  iconName: string;
  accent: ProtocolAccent;
}

export type SessionStatus = "active" | "completed" | "interrupted";

export interface SessionRow {
  protocolId: string;
  startedAt: number;
  endedAt: number | null;
  targetDurationMs: number;
  actualDurationMs: number | null;
  status: SessionStatus;
}
```

### 2. Store com persistência

```ts
// src/store/store.ts
import { createStore } from "tinybase";
import { createExpoSqlitePersister } from "tinybase/persisters/persister-expo-sqlite";
import { openDatabaseSync } from "expo-sqlite";

export const store = createStore();

const db = openDatabaseSync("jejum.db");

export const persister = createExpoSqlitePersister(store, db, {
  mode: "tabular",
  tables: {
    load: { protocols: "protocols", sessions: "sessions" },
    save: { protocols: "protocols", sessions: "sessions" },
  },
});

export async function initStore() {
  await persister.load();
  persister.startAutoSave();
}
```

### 3. Seed dos protocolos

```ts
// src/store/seed.ts
import type { ProtocolRow } from "./schema";
import type { Store } from "tinybase";

export const defaultProtocols: Record<string, ProtocolRow> = {
  "protocol-1": {
    label: "13:11",
    levelLabel: "INICIANTE",
    level: "iniciante",
    fastHours: 13,
    eatHours: 11,
    iconName: "Sun",
    accent: "indigo",
  },
  "protocol-2": {
    label: "16:8",
    levelLabel: "INTERMEDIÁRIO",
    level: "intermediario",
    fastHours: 16,
    eatHours: 8,
    iconName: "Clock",
    accent: "indigo",
  },
  "protocol-3": {
    label: "18:6",
    levelLabel: "AVANÇADO",
    level: "avancado",
    fastHours: 18,
    eatHours: 6,
    iconName: "Flame",
    accent: "orange",
  },
  "protocol-4": {
    label: "20:4",
    levelLabel: "GUERREIRO",
    level: "guerreiro",
    fastHours: 20,
    eatHours: 4,
    iconName: "Zap",
    accent: "orange",
  },
  "protocol-5": {
    label: "36h",
    levelLabel: "MONGE",
    level: "monge",
    fastHours: 36,
    eatHours: null,
    iconName: "Brain",
    accent: "teal",
  },
  "protocol-6": {
    label: "Personalizado",
    levelLabel: "CRIE O SEU",
    level: "personalizado",
    fastHours: 0,
    eatHours: null,
    iconName: "SlidersHorizontal",
    accent: "muted",
  },
};

export function seedProtocols(store: Store) {
  const existing = store.getTable("protocols");
  if (Object.keys(existing).length === 0) {
    Object.entries(defaultProtocols).forEach(([id, protocol]) => {
      store.setRow("protocols", id, protocol);
    });
  }
}
```

### 4. Queries

```ts
// src/store/queries.ts
import { createQueries } from "tinybase";
import { store } from "./store";

export const queries = createQueries(store);

queries.setQueryDefinition("sessionsByMonth", "sessions", ({ select }) => {
  select("protocolId");
  select("startedAt");
  select("actualDurationMs");
  select("status");
  select((getCell) => {
    const d = new Date(getCell("startedAt") as number);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  }).as("monthKey");
});
```

### 5. Cálculo de streak

```ts
// src/store/streak.ts
export function calculateStreak(sessionsByDayDesc: { date: string; metGoal: boolean }[]): number {
  let streak = 0;
  for (const day of sessionsByDayDesc) {
    if (!day.metGoal) break;
    streak++;
  }
  return streak;
}
```

## Validação

```ts
// Testar em código:
import { store, initStore } from "./src/store/store";
import { seedProtocols } from "./src/store/seed";

await initStore();
seedProtocols(store);
console.log(store.getTable("protocols")); // 6 rows

// Fechar e reabrir — dados devem persistir
await initStore();
console.log(store.getTable("protocols")); // ainda 6 rows
```

Checklist:

- [ ] `initStore()` carrega dados do SQLite sem erro
- [ ] `seedProtocols()` insere 6 protocolos na primeira vez
- [ ] Segunda chamada a `seedProtocols()` não duplica dados
- [ ] `store.getTable('protocols')` retorna 6 rows com campos corretos
- [ ] `calculateStreak()` retorna número correto para dados de teste
- [ ] Schema dos types confere com seção 5 do project.md

## Referências do project.md

- Seção 5 — Modelagem de dados (schema, store, queries, streak)

## Docs MCP (Context7)

```bash
# TinyBase: createStore, persisters, expo-sqlite
ctx7 library tinybase
ctx7 docs /tinybase/docs "createStore createExpoSqlitePersister tabular mode expo-sqlite"

# TinyBase: queries
ctx7 docs /tinybase/docs "createQueries setQueryDefinition select derived column"

# TinyBase: ui-react hooks
ctx7 docs /tinybase/docs "Provider useCreateStore useTable useRow useResultTable"
```

## Próximo passo

→ [04-navigation.md](04-navigation.md)
