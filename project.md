# Prompt: Implementar App de Jejum Intermitente (Android · Expo · TypeScript)

> **Como usar este documento:** cole este arquivo inteiro como prompt para um agente de codificação (Claude Code ou similar). Ele contém todo o contexto visual e técnico necessário para implementar as 3 telas abaixo **sem depender das imagens originais** — cores, textos, ícones, dados e comportamento foram extraídos e documentados explicitamente. Onde uma informação não podia ser extraída com certeza absoluta (espaçamento exato, alguns estados de tela), isso está sinalizado como estimativa ou extrapolação, nunca apresentado como fato.
>
> **Imagens de referência:** as capturas de tela originais estão na pasta `references/`:
>
> - `references/Html → Body.png` — Tela 1: Seleção de Protocolo
> - `references/Html → Body-1.png` — Tela 2: Cronômetro / Próximo Jejum
> - `references/Html → Body-2.png` — Tela 3: Histórico de Jejum
>
> Consulte essas imagens diretamente ao implementar cada tela para validar alinhamento visual, cores e hierarquia.

Implemente um aplicativo Expo em TypeScript chamado `fastic` seguindo todas as especificações abaixo.

---

## 1. Contexto do produto

- **O que é:** app de acompanhamento de jejum intermitente (intermittent fasting tracker).
- **Idioma:** português do Brasil (pt-BR) em 100% da interface.
- **Plataforma-alvo:** **Android exclusivamente**. Não escreva nenhum código condicional para iOS (`Platform.OS === 'ios'`), não se preocupe com paridade visual iOS, e assuma comportamento/gestos do Android como padrão.
- **Tema:** escuro único — não há modo claro nas telas de referência, não implemente toggle de tema a menos que seja pedido depois.
- **Identidade visual:** fundo quase-preto azulado, acento de marca em indigo/roxo vibrante, com cores de apoio laranja/pêssego (protocolos avançados), teal/ciano (protocolo "monge"), verde (sucesso) e vermelho (interrupção).
- **Escopo desta entrega — 3 telas:**
  1. Seleção de Protocolo de Jejum ("Escolha um jejum")
  2. Cronômetro / Preparação do Próximo Jejum ("Próximo Jejum")
  3. Histórico de Jejum ("Histórico de Jejum")

---

## 2. Stack técnica obrigatória

| Camada                 | Tecnologia                                                                             | Observação                                                               |
| ---------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Framework              | Expo (managed workflow)                                                                | SDK 56 ou superior — é a versão mínima em que a API do Expo UI é estável |
| Linguagem              | TypeScript                                                                             | `strict: true`                                                           |
| Navegação              | `expo-router`                                                                          | roteamento por arquivo                                                   |
| Design system          | `@shopify/restyle`                                                                     | tema tipado, `createBox`, `createText`, `createVariant`                  |
| Componentes nativos    | `@expo/ui` (`@expo/ui/jetpack-compose` e/ou camada universal)                          | renderiza Jetpack Compose real no Android                                |
| Animações              | `react-native-reanimated` (latest)                                                     | worklets, `useSharedValue`, `useAnimatedProps`                           |
| Persistência local     | `tinybase` + `tinybase/persisters/persister-expo-sqlite` + `expo-sqlite`               | Store reativo persistido em SQLite local                                 |
| Ícones                 | `lucide-react-native`                                                                  | traço fino/geométrico, compatível com o estilo de referência             |
| Fontes                 | **Plus Jakarta Sans** (títulos e números grandes) + **Hanken Grotesk** (demais textos) | fontes customizadas via expo-font                                        |
| Gerenciador de pacotes | Bun                                                                                    |                                                                          |

### Setup inicial

```bash
npx create-expo-app@latest fastic
cd fastic

# Módulos nativos — use sempre `expo install` para manter a versão compatível com o SDK instalado
npx expo install expo-router expo-sqlite react-native-svg react-native-safe-area-context react-native-screens

# Design system e estado — pacotes JS puros
bun add @shopify/restyle tinybase lucide-react-native

# Expo UI — módulo nativo
npx expo install @expo/ui

# Reanimated: foi pedido explicitamente "@latest". Isso instala a versão mais nova do npm,
# que pode estar um passo à frente da versão validada pelo time do Expo para este SDK.
# Se preferir a opção mais segura/testada, troque a linha abaixo por:
#   npx expo install react-native-reanimated
bun add react-native-reanimated@latest
```

Notas de setup:

- Adicione `react-native-reanimated/plugin` como **último** item do array `plugins` em `babel.config.js`.
- Como o projeto usa `@expo/ui` e `expo-sqlite` (módulos nativos), o Expo Go pode não cobrir 100% do fluxo — valide cedo se um **development build** (`npx expo run:android` ou EAS Build) será necessário.
- Configure edge-to-edge no Android (o SDK recente do Expo já direciona para isso por padrão) e defina a status bar com ícones claros (`style="light"`), já que o fundo do app é escuro.
- Instale `react-native-safe-area-context` e envolva as telas com `SafeAreaView`/`useSafeAreaInsets`, pois todas as telas de referência têm conteúdo colado ao topo.

---

## 3. Arquitetura de pastas

Seguindo o padrão de `app/` contendo **apenas** arquivos de rota, com lógica de tela e componentes vivendo em `src/` — mesma convenção já usada em outros projetos Expo Router:

```
fastic/
├─ app/
│  ├─ _layout.tsx                 # Stack raiz + ThemeProvider + Provider do TinyBase
│  ├─ index.tsx                   # rota "/" → Tela 1: Seleção de Protocolo
│  ├─ jejum-ativo.tsx             # rota → Tela 2: Cronômetro / Próximo Jejum
│  └─ historico.tsx               # rota → Tela 3: Histórico
├─ src/
│  ├─ theme/
│  │  ├─ theme.ts                 # tema Restyle (cores, tipografia, espaçamento, radii)
│  │  └─ components.ts            # Box, Text, Card tipados pelo tema
│  ├─ store/
│  │  ├─ schema.ts                # tipos das tabelas TinyBase
│  │  ├─ store.ts                 # createStore + createExpoSqlitePersister
│  │  ├─ queries.ts               # agrupamento mensal, totais
│  │  ├─ streak.ts                # cálculo de sequência (função pura, não é Query declarativa)
│  │  └─ seed.ts                  # os 6 protocolos padrão
│  ├─ features/
│  │  ├─ protocol-selection/
│  │  │  ├─ ProtocolSelectionScreen.tsx
│  │  │  ├─ ProtocolCard.tsx
│  │  │  └─ useProtocolSelection.ts
│  │  ├─ active-fast/
│  │  │  ├─ ActiveFastScreen.tsx
│  │  │  ├─ FastingRing.tsx
│  │  │  └─ useActiveFast.ts
│  │  └─ history/
│  │     ├─ HistoryScreen.tsx
│  │     ├─ MonthPillSelector.tsx
│  │     ├─ HistoryEntryCard.tsx
│  │     ├─ StatCard.tsx
│  │     └─ useFastingHistory.ts
│  └─ components/
│     ├─ PrimaryButton.tsx
│     └─ IconCircle.tsx
```

---

## 4. Design tokens — tema Restyle

### Fontes (tipografia)

Duas famílias de fontes são utilizadas com divisão clara de responsabilidade:

| Fonte                 | Uso                                                                  |
| --------------------- | -------------------------------------------------------------------- |
| **Plus Jakarta Sans** | Títulos de tela, números grandes, valores de protocolo               |
| **Hanken Grotesk**    | Todo o restante (subtítulos, labels, badges, corpo de texto, botões) |

**Mapeamento por tela:**

| Tela   | Elemento                                           | Fonte             |
| ------ | -------------------------------------------------- | ----------------- |
| Tela 1 | Título "Escolha um jejum"                          | Plus Jakarta Sans |
| Tela 1 | Valores dos cards (13:11, 16:8, 18:6, 20:4, 36h)   | Plus Jakarta Sans |
| Tela 1 | "Personalizado"                                    | Plus Jakarta Sans |
| Tela 1 | Labels (INICIANTE, INTERMEDIÁRIO, etc.)            | Hanken Grotesk    |
| Tela 2 | Número do cronômetro (16h)                         | Plus Jakarta Sans |
| Tela 2 | Label "PRÓXIMO JEJUM", texto de apoio, botão, link | Hanken Grotesk    |
| Tela 3 | Título "Histórico de Jejum"                        | Plus Jakarta Sans |
| Tela 3 | Números de "Total de Jejuns" e "Sequência Atual"   | Plus Jakarta Sans |
| Tela 3 | Demais textos (labels, badges, status, pills)      | Hanken Grotesk    |

> **Nota:** na definição dos `textVariants` do tema Restyle, mapeie `fontFamily` de cada variante para a família correta (ex.: `screenTitle`, `heroNumber`, `statNumber`, `cardValue` → `'PlusJakartaSans_800ExtraBold'`; o resto → `'HankenGrotesk_400Regular'` ou `_500Medium`/_`700Bold` conforme o peso).

**Nível de precisão:** as cores abaixo vêm exatamente dos três exports de paleta fornecidos (um por tela). Onde os três exports traziam tons de fundo quase idênticos (`#151722`, `#0F111A`, `#0F172A`), eles foram consolidados em `mainBackground` para dar consistência entre telas — se a intenção original era ter 3 tons de fundo sutilmente diferentes por tela, use os valores originais (preservados no anexo ao final deste documento). **Espaçamento, raio de borda e tamanho de fonte não vieram de specs numéricos** — são estimativas cuidadosas a partir da proporção visual. Ajuste com os valores exatos do Figma (dev mode) se precisão de pixel for necessária.

```ts
// src/theme/theme.ts
import { createTheme } from "@shopify/restyle";

const palette = {
  // Fundos (escuro, quase-preto azulado)
  mainBackground: "#0F111A",
  backgroundElevated: "#1A1C29",
  cardDefault: "#2B2E42",
  cardMuted: "#272A3D",
  cardBorderDefault: "#33364D",
  statCardBackground: "#1E293B",
  ringTrackBackground: "#2B2C37",

  // Indigo / roxo — cor de marca e estado "selecionado"
  indigo50: "#E1E0FF",
  indigo100: "#C0C1FF",
  indigoRing: "#BCC2FF",
  indigoBorder: "#8B8DF2",
  indigoButton: "#6063EE",
  indigoPill: "#4648D4",

  // Laranja / pêssego — protocolos avançado e guerreiro
  orangeIconBg: "#FFDBCA",
  orangeIconFg: "#9D4300",
  orangeStreak: "#FD761A",

  // Teal / ciano — protocolo monge
  tealIconBg: "#ACEDFF",
  tealIconFg: "#006577",

  // Verde — sucesso / meta atingida
  greenBg: "#34D399",
  green: "#10B981",

  // Vermelho — interrompido / erro
  redBg: "#FFDAD6",
  red: "#BA1A1A",

  // Neutros / texto
  white: "#FFFFFF",
  gray100: "#E2E2E9",
  gray200: "#C7C6D4",
  gray300: "#94A3B8",
  gray400: "#6B7280",
};

const theme = createTheme({
  colors: {
    mainBackground: palette.mainBackground,
    backgroundElevated: palette.backgroundElevated,

    cardBackground: palette.cardDefault,
    cardBackgroundMuted: palette.cardMuted,
    cardBorderDefault: palette.cardBorderDefault,
    cardBorderSelected: palette.indigoBorder,
    statCardBackground: palette.statCardBackground,

    textPrimary: palette.white,
    textSecondary: palette.gray200,
    textMuted: palette.gray300,
    textLabel: palette.gray400,

    brandPrimary: palette.indigoButton,
    brandPrimaryLight: palette.indigo50,
    brandPill: palette.indigoPill,
    ringColor: palette.indigoRing,
    ringTrack: palette.ringTrackBackground,

    iconBgIndigo: palette.indigo50,
    iconFgIndigo: palette.indigoButton,
    iconBgOrange: palette.orangeIconBg,
    iconFgOrange: palette.orangeIconFg,
    iconBgTeal: palette.tealIconBg,
    iconFgTeal: palette.tealIconFg,
    streakFlame: palette.orangeStreak,

    success: palette.green,
    successBg: palette.greenBg,
    danger: palette.red,
    dangerBg: palette.redBg,

    white: palette.white,
    transparent: "transparent",
  },
  spacing: {
    xxs: 4,
    xs: 8,
    s: 12,
    m: 16,
    l: 20,
    xl: 24,
    xxl: 32,
    xxxl: 40,
  },
  borderRadii: {
    s: 12,
    m: 16,
    l: 20,
    xl: 24,
    pill: 999,
  },
  textVariants: {
    screenTitle: { fontSize: 32, fontWeight: "800", color: "textPrimary", lineHeight: 38 },
    screenSubtitle: { fontSize: 16, fontWeight: "400", color: "textSecondary", lineHeight: 22 },
    heroNumber: { fontSize: 64, fontWeight: "800", color: "textPrimary" },
    statNumber: { fontSize: 36, fontWeight: "800", color: "textPrimary" },
    statLabel: { fontSize: 14, fontWeight: "500", color: "textMuted" }, // caixa normal, NÃO uppercase
    cardValue: { fontSize: 28, fontWeight: "800", color: "textPrimary" },
    overline: {
      fontSize: 12,
      fontWeight: "700",
      color: "textLabel",
      letterSpacing: 0.8,
      textTransform: "uppercase",
    },
    body: { fontSize: 16, fontWeight: "400", color: "textSecondary", lineHeight: 22 },
    badge: { fontSize: 13, fontWeight: "700", color: "brandPrimaryLight" },
    buttonLabel: { fontSize: 16, fontWeight: "700", color: "white" },
    linkLabel: { fontSize: 15, fontWeight: "500", color: "textSecondary" },
    defaults: { fontSize: 16, color: "textPrimary" },
  },
  cardVariants: {
    defaults: {
      borderRadius: "xl",
      padding: "l",
      backgroundColor: "cardBackground",
      borderWidth: 1,
      borderColor: "cardBorderDefault",
    },
    selected: { borderWidth: 2, borderColor: "cardBorderSelected" },
    muted: { backgroundColor: "cardBackgroundMuted", opacity: 0.6, borderWidth: 0 },
    stat: { backgroundColor: "statCardBackground", borderWidth: 0 },
  },
});

export type Theme = typeof theme;
export default theme;
```

```ts
// src/theme/components.ts
import {
  createBox,
  createText,
  createRestyleComponent,
  createVariant,
  VariantProps,
} from "@shopify/restyle";
import type { ComponentProps } from "react";
import { Theme } from "./theme";

export const Box = createBox<Theme>();
export const Text = createText<Theme>();

export const Card = createRestyleComponent<
  VariantProps<Theme, "cardVariants"> & ComponentProps<typeof Box>,
  Theme
>([createVariant({ themeKey: "cardVariants" })], Box);
```

---

## 5. Modelagem de dados (TinyBase)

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
  label: string; // ex: "16:8", "36h", "Personalizado"
  levelLabel: string; // ex: "INTERMEDIÁRIO", "CRIE O SEU"
  level: ProtocolLevel;
  fastHours: number; // horas de jejum-alvo
  eatHours: number | null; // null para "36h" e "personalizado"
  iconName: string; // nome do ícone lucide, ex: "Clock"
  accent: ProtocolAccent;
}

export type SessionStatus = "active" | "completed" | "interrupted";

export interface SessionRow {
  protocolId: string;
  startedAt: number; // epoch ms
  endedAt: number | null;
  targetDurationMs: number;
  actualDurationMs: number | null;
  status: SessionStatus;
}
```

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
  await persister.load(); // carrega o que já existe no SQLite
  persister.startAutoSave(); // toda mudança no Store é gravada automaticamente
}
```

```ts
// src/store/queries.ts
import { createQueries } from "tinybase";
import { store } from "./store";

export const queries = createQueries(store);

// Agrupamento de sessões por mês/ano, para alimentar o MonthPillSelector e a lista da Tela 3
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

O **cálculo de sequência ("Sequência Atual")** deve ficar fora do sistema de `Queries` declarativo do TinyBase — ele exige uma varredura sequencial dia a dia (hoje → ontem → anteontem...) até encontrar um dia sem sessão completa que bateu a meta, o que é mais natural como função pura sobre o resultado ordenado de `sessions`:

```ts
// src/store/streak.ts
// Percorra as sessões (status "completed" e completionPercentage >= 100) agrupadas por dia,
// a partir de hoje, e conte dias consecutivos até o primeiro "buraco".
export function calculateStreak(sessionsByDayDesc: { date: string; metGoal: boolean }[]): number {
  let streak = 0;
  for (const day of sessionsByDayDesc) {
    if (!day.metGoal) break;
    streak++;
  }
  return streak;
}
```

Use os hooks de `tinybase/ui-react` (`Provider`, `useCreateStore`, `useTable`, `useRow`, `useResultTable`) para consumir o Store de forma reativa dentro dos componentes de tela, em vez de ler o Store imperativamente.

---

## 6. Navegação (Expo Router)

- **`app/_layout.tsx`** — `Stack` raiz com header oculto (`headerShown: false`, pois cada tela desenha seu próprio cabeçalho), envolvido por `ThemeProvider` (Restyle) e pelo `Provider` do TinyBase. Deve chamar `initStore()` no mount e exibir um estado de carregamento simples até a persistência terminar de carregar.
- **`app/index.tsx`** → `ProtocolSelectionScreen`. Ao tocar em um card, navegue para `jejum-ativo` passando o protocolo escolhido: `router.push({ pathname: '/jejum-ativo', params: { protocolId } })`.
- **`app/jejum-ativo.tsx`** → `ActiveFastScreen`, lê `protocolId` via `useLocalSearchParams()`.
- **`app/historico.tsx`** → `HistoryScreen`.

**Ponto em aberto (não há referência visual para isso):** as imagens não mostram uma tab bar nem um botão explícito levando à tela de Histórico. Duas opções razoáveis:

1. Um ícone de histórico no cabeçalho da tela de Cronômetro (mais simples, cabe no escopo atual);
2. Uma `Tabs` do Expo Router, se o app crescer para mais telas no futuro.
   Escolha a opção 1 para este escopo, mas trate como decisão de produto a confirmar.

---

## 7. Especificação das telas

### 7.1 Tela 1 — Escolha um Jejum (`ProtocolSelectionScreen`)

**Estrutura (topo → base), dentro de `SafeAreaView` + `ScrollView`, padding horizontal `xl`:**

1. Título **"Escolha um jejum"** — variant `screenTitle`, alinhado à esquerda.
2. Subtítulo **"Selecione a janela de jejum que melhor se adapta à sua rotina hoje."** — variant `screenSubtitle`, alinhado à esquerda, `marginTop: 'xs'`, `marginBottom: 'xl'`.
3. Grid de 2 colunas × 3 linhas de `ProtocolCard`, `gap: 'm'` (16).

**`ProtocolCard` — especificação visual:**

- Container: `Card` variant `defaults` (borderRadius `xl`/24, padding `l`/20), proporção levemente mais alta que larga (~1:1.15).
- Estado **selecionado** (aplica-se por padrão ao card "16:8" nesta referência): variant adicional `selected` — borda de 2px cor `cardBorderSelected` (#8B8DF2) **+** glow externo: `shadowColor: '#8B8DF2', shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: {width: 0, height: 0}, elevation: 8`.
- `IconCircle`: círculo de 64dp, centralizado, `marginBottom: 'm'`.
- Valor principal: variant `cardValue` (28px). Para o card "Personalizado", troque por variant menor (~20px) já que "Personalizado" é uma palavra longa — ou permita quebra em 2 linhas.
- Rótulo inferior: variant `overline` (uppercase, letter-spaced, cinza).

**Dados dos 6 cards (seed padrão):**

| Protocolo     | Rótulo        | Ícone (lucide)      | Cor do ícone                                | Estado                                      |
| ------------- | ------------- | ------------------- | ------------------------------------------- | ------------------------------------------- |
| 13:11         | INICIANTE     | `Sun`               | indigo (bg `#E1E0FF` / fg `#6063EE`)        | normal                                      |
| 16:8          | INTERMEDIÁRIO | `Clock`             | indigo                                      | **selecionado por padrão**                  |
| 18:6          | AVANÇADO      | `Flame`             | laranja (bg `#FFDBCA` / fg `#9D4300`)       | normal                                      |
| 20:4          | GUERREIRO     | `Zap`               | laranja                                     | normal                                      |
| 36h           | MONGE         | `Brain`             | teal (bg `#ACEDFF` / fg `#006577`)          | normal                                      |
| Personalizado | CRIE O SEU    | `SlidersHorizontal` | neutro/muted (bg `#33364D`, fg cinza claro) | card com opacidade ~0.6, sem valor numérico |

**Interação:** `Pressable` + Reanimated — `scale` para 0.97 no `onPressIn`, `withSpring` de volta no `onPressOut`; troca de `borderColor`/`shadowOpacity` animada com `withTiming` (~220ms) ao selecionar. Tocar em um card navega para a Tela 2 levando o `protocolId`.

O card **"Personalizado"** não tem referência visual para o fluxo de criação — ao ser tocado, abra uma sheet/modal (ver seção 9) para o usuário definir horas de jejum/alimentação customizadas. Isso está fora do escopo pixel-a-pixel desta entrega.

---

### 7.2 Tela 2 — Próximo Jejum (`ActiveFastScreen`)

**Estrutura, centralizada verticalmente, padding horizontal `xl`:**

1. `FastingRing` — anel circular central, ~300–320dp de diâmetro, espessura do traço ~14–16dp:
   - Cor do anel: `ringColor` (#BCC2FF), com glow externo suave na mesma cor.
   - Trilha de fundo do anel (parte não preenchida): `ringTrack` (#2B2C37).
   - Centro do anel: label pequeno uppercase **"PRÓXIMO JEJUM"** (variant `overline`, mas cor `brandPrimaryLight` #E1E0FF em vez de cinza) + número grande **"16h"** (variant `heroNumber`, branco).
2. Texto de apoio: **"Prepare-se para o seu período de jejum. Mantenha-se hidratado."** — variant `body`, `textAlign: 'center'`, `maxWidth: '85%'`, `marginTop: 'xxl'`.
3. Botão primário **"Começar Jejum"** — full width menos padding lateral, altura ~56dp, `borderRadius: 'pill'`, `backgroundColor: 'brandPrimary'` (#6063EE), ícone `Play` à esquerda do texto, texto branco (variant `buttonLabel`).
4. Link secundário **"Definir lembrete"** — abaixo do botão, centralizado, ícone `Bell` + texto (variant `linkLabel`, cor `#E2E2E9`), sem background.

**Estados da tela (extrapolação necessária — a referência mostra só o estado 1):**

1. **Preparação** (estado da imagem): anel estático exibindo a duração-alvo do protocolo escolhido (`fastHours` do `ProtocolRow`); botão "Começar Jejum" visível e habilitado.
2. **Em andamento** (após tocar "Começar Jejum"): grava uma nova `SessionRow` com `status: 'active'`; o anel passa a preencher progressivamente (`elapsed / targetDurationMs`); o número central passa a mostrar o tempo **restante** (contagem regressiva), atualizado a cada minuto; o botão principal muda para algo como "Encerrar Jejum" (ação secundária, ex.: outline vermelho).

**`FastingRing` — implementação recomendada:**

- Base: `react-native-svg` com dois `<Circle>` sobrepostos (trilha + progresso), usando `Animated.createAnimatedComponent(Circle)` do Reanimated para animar `strokeDashoffset` via `useAnimatedProps`.
- Anime a UI a cada tick (ex.: a cada minuto), não literalmente ao longo de 16h contínuas — o valor de progresso é recalculado e a transição entre os dois valores é que é suavizada com `withTiming`.
- Alternativa: `@shopify/react-native-skia` para um glow mais rico nativamente (mais trabalho, use apenas se o glow via `shadow*` do SVG/View não for suficiente).

---

### 7.3 Tela 3 — Histórico de Jejum (`HistoryScreen`)

**Estrutura (topo → base), padding horizontal `xl`:**

1. **Cabeçalho:** botão voltar (ícone `ArrowLeft` dentro de círculo ~40dp, fundo `backgroundElevated`) + título **"Histórico de Jejum"** (variant `screenTitle`, ~28px para caber ao lado do botão). Linha divisória sutil (1dp, baixa opacidade) logo abaixo.
2. **Duas `StatCard` lado a lado** (grid 2 colunas, `gap: 'm'`, variant de card `stat`):
   - Card 1: ícone `Calendar` (bg indigo claro), label **"Total de Jejuns"** (variant `statLabel` — caixa normal, **não** uppercase), valor **"142"** (variant `statNumber`).
   - Card 2: ícone `Flame` cor `streakFlame` (#FD761A), label **"Sequência Atual"**, valor **"12"** + palavra "dias" menor ao lado.
3. Seção **"Neste Mês"** — título de seção à esquerda + pill **"2024"** à direita (ano, tocável — abre seletor de ano, ver seção 9).
4. **`MonthPillSelector`** — `ScrollView` horizontal de pills: **"Maio"** (selecionado, `backgroundColor: 'brandPill'` #4648D4, texto branco), **"Abril"**, **"Março"**, **"Fev"**, e mais meses roláveis à direita — não selecionados usam texto/fundo em `textLabel` (#6B7280), sem preenchimento sólido.
5. **Lista de `HistoryEntryCard`** (`FlatList` vertical, `gap: 'm'`), cada item:
   - Ícone circular à esquerda (~44dp): `Check` verde (bg `successBg` translúcido, ícone `success` #34D399) para sessões completas; `X` vermelho (bg `dangerBg` #FFDAD6, ícone `danger` #BA1A1A) para interrompidas.
   - Coluna central: label do dia — **"Hoje"** / **"Ontem"** usam texto relativo; demais usam formato **"D de MMM"** (ex.: "24 de Mai") — seguido da duração em destaque, ex. **"16h 05m"**.
   - Coluna direita: badge do protocolo (ex. **"16:8"**, pill pequena com fundo `brandPill` a 20% de opacidade) acima do status: **"100% da meta"** / **"102% da meta"** / **"98% da meta"** (texto `textMuted`) **ou** **"Interrompido"** (texto `danger`, substitui a % quando `status === 'interrupted'`).
6. Botão **"Carregar mais meses"** — outline, full width, texto centralizado, ao final da lista.

**Regra de dados por trás de cada card:** `completionPercentage = round(actualDurationMs / targetDurationMs * 100)`; quando `status === 'interrupted'`, exiba "Interrompido" em vez da porcentagem, independente do valor calculado.

Dados de exemplo vistos na referência (útil para popular um seed/mock durante o desenvolvimento):

| Dia       | Duração | Protocolo | Status                  |
| --------- | ------- | --------- | ----------------------- |
| Hoje      | 16h 05m | 16:8      | Completo — 100% da meta |
| Ontem     | 16h 20m | 16:8      | Completo — 102% da meta |
| 24 de Mai | 15h 45m | 16:8      | Completo — 98% da meta  |
| 23 de Mai | 12h 10m | 16:8      | Interrompido            |

---

## 8. Animações (Reanimated) — checklist

- **Seleção de card (Tela 1):** `scale` + `borderColor` + `shadowOpacity`, spring/timing ~200–250ms.
- **Entrada da grade/lista:** stagger leve (fade + `translateY` 8–12dp) ao montar a tela, com `entering={FadeInDown.delay(i * 40)}` (Layout Animations do Reanimated).
- **Anel de progresso (Tela 2):** `useAnimatedProps` no `strokeDashoffset`; pulso sutil de glow (`shadowOpacity` entre 0.25–0.45 em loop lento) enquanto o jejum está ativo.
- **Botão "Começar Jejum":** leve scale-down no `onPressIn`.
- **Lista de histórico:** `entering={FadeIn}` por item ao carregar mais meses; animação de `Layout` ao inserir itens.

---

## 9. Guia de decisão: Restyle vs. Expo UI

A linguagem visual das 3 telas é **inteiramente autoral** (cores de marca específicas, glow, bordas customizadas) — os componentes nativos do `@expo/ui` seguem Material 3 do Jetpack Compose e não reproduzem esse visual sem sobrescrever fortemente os estilos, o que anula a vantagem de usar um componente nativo. Por isso a maior parte da interface visível nas 3 telas deve ser **Restyle puro**, reservando o Expo UI para pontos de interação onde o comportamento nativo do sistema é o que o usuário já espera:

| Elemento                                              | Implementação recomendada                                       | Por quê                                                                      |
| ----------------------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `ProtocolCard` (Tela 1)                               | Restyle (`Pressable` + `Card`)                                  | Visual 100% customizado — borda e glow exatos                                |
| Botão "Começar Jejum"                                 | Restyle (`Pressable` + `Card`/`Box`)                            | Pill roxo com cor de marca exata; um `Button` nativo seguiria Material 3     |
| Anel de progresso                                     | `react-native-svg` + Reanimated (fora de Restyle e Expo UI)     | Nenhuma das duas libs desenha SVG animado                                    |
| Switch "lembrete ativo" (dentro do modal de lembrete) | **Expo UI** `Switch` (`@expo/ui/jetpack-compose`)               | Controle padrão do sistema — usuário já reconhece o toggle nativo do Android |
| Seletor de horário do lembrete                        | **Expo UI** `DateTimePicker`                                    | Picker nativo é mais familiar e acessível do que reconstruir um customizado  |
| Sheet "Personalizado" (criar protocolo customizado)   | Container **Expo UI** `BottomSheet`, campos internos em Restyle | Bottom sheet nativo tem gestos/physics caros de replicar manualmente         |
| Seletor de ano ("2024")                               | **Expo UI** `Picker`                                            | Nativo, rápido de implementar, comportamento já conhecido pelo usuário       |
| Botão "Carregar mais meses"                           | Restyle                                                         | Precisa casar com o outline/tema customizado                                 |
| Badges de status/protocolo                            | Restyle (`Box` + `Text`)                                        | Puramente decorativo, sem interação nativa a ganhar                          |

**Regra geral:** elemento puramente visual/de marca → Restyle. Elemento cuja interação o usuário já espera se comportar como o sistema operacional (toggle, seleção de data/hora, bottom sheet com gestos) → Expo UI.

Todo componente `@expo/ui` deve estar dentro de um `Host` (obrigatório pela própria lib); ao integrá-lo dentro de uma tela majoritariamente Restyle, isole-o num container próprio para não misturar o modelo de layout do Compose com o do Restyle/Yoga.

---

## 10. Ícones (`lucide-react-native`)

| Uso                                        | Ícone               |
| ------------------------------------------ | ------------------- |
| Sol (13:11)                                | `Sun`               |
| Relógio (16:8)                             | `Clock`             |
| Chama (18:6; também "sequência" na Tela 3) | `Flame`             |
| Raio (20:4)                                | `Zap`               |
| Cérebro (36h)                              | `Brain`             |
| Ajustes (Personalizado)                    | `SlidersHorizontal` |
| Voltar (Histórico)                         | `ArrowLeft`         |
| Sino (Definir lembrete)                    | `Bell`              |
| Play (Começar Jejum)                       | `Play`              |
| Calendário (Total de Jejuns)               | `Calendar`          |
| Check (sessão completa)                    | `Check`             |
| X (sessão interrompida)                    | `X`                 |

---

## 11. Fora do escopo visual desta entrega

Estes pontos são necessários para o app funcionar, mas **não existe imagem de referência** para eles — trate como decisões de produto a validar, não como specs pixel-perfect:

- Modal/sheet de "Definir lembrete" (Tela 2).
- Fluxo de criação de protocolo personalizado (card "Personalizado", Tela 1).
- Seletor de ano ao tocar em "2024" (Tela 3).
- Estado "em andamento" do cronômetro (Tela 2) — descrito na seção 7.2 como extrapolação razoável, não como fato extraído da imagem.

---

## 12. Checklist de aceite (Definition of Done)

- [ ] As 3 telas usam as cores exatas listadas na seção 4 (conferir com um color picker sobre capturas reais do app rodando).
- [ ] Card "16:8" aparece pré-selecionado na primeira renderização da Tela 1.
- [ ] Card "Personalizado" tem opacidade reduzida e não exibe valor numérico de horas.
- [ ] Labels dos `StatCard` (Tela 3) estão em caixa normal — **não** uppercase (diferente dos rótulos da Tela 1).
- [ ] O anel da Tela 2 anima corretamente de 0% a 100% e atualiza o texto central quando o jejum está ativo.
- [ ] Sessões persistem entre reinícios do app (feche e reabra para validar).
- [ ] "Sequência Atual" recalcula corretamente ao completar ou interromper um jejum.
- [ ] Todos os textos estão em pt-BR, idênticos aos listados neste documento.
- [ ] Nenhum código condiciona comportamento por `Platform.OS === 'ios'`.
- [ ] Tema aplicado via um único `ThemeProvider`, sem estilos inline divergindo dos tokens do tema.

---

## Anexo — mapeamento bruto de cores extraídas por tela

Preservado para conferência, caso quaisquer decisões de consolidação tomadas na seção 4 precisem ser revertidas.

### Tela 1 — Escolha um Jejum

| Hex       | Opacidade | Papel provável                             |
| --------- | --------- | ------------------------------------------ |
| `#C7C4D7` | 100%      | Texto secundário/subtítulo                 |
| `#E1E2F6` | 100%      | Fundo do círculo de ícone (variação clara) |
| `#151722` | 100%      | Fundo da tela                              |
| `#2B2E42` | 100%      | Fundo do card não selecionado              |
| `#8B8DF2` | 100%      | Borda do card selecionado                  |
| Linear    | 100%      | Gradiente linear (brilho) — não crítico    |
| `#9D4300` | 100%      | Ícone chama/raio                           |
| `#E1E0FF` | 100%      | Fundo do círculo de ícone (indigo)         |
| `#FFDBCA` | 100%      | Fundo do círculo de ícone (laranja)        |
| `#000000` | 0%        | Base de sombra (transparente)              |
| `#006577` | 100%      | Ícone cérebro (monge)                      |
| `#1A1C29` | 100%      | Superfície elevada alternativa             |
| `#272A3D` | 100%      | Fundo do card "Personalizado"              |
| `#33364D` | 100%      | Borda padrão (não selecionada)             |
| Linear    | 100%      | Gradiente linear (2ª instância)            |
| `#8B8DF2` | 5%        | Glow externo do card selecionado           |
| `#ACEDFF` | 100%      | Fundo do círculo de ícone (teal)           |
| `#FFFFFF` | 100%      | Texto principal                            |

### Tela 2 — Próximo Jejum

| Hex       | Opacidade | Papel provável                   |
| --------- | --------- | -------------------------------- |
| `#BCC2FF` | 100%      | Cor do anel de progresso         |
| `#0F111A` | 100%      | Fundo da tela                    |
| `#2B2C37` | 100%      | Trilha de fundo do anel          |
| `#E1E0FF` | 100%      | Texto do label "PRÓXIMO JEJUM"   |
| `#000000` | 0%        | Base de sombra (transparente)    |
| `#6063EE` | 100%      | Fundo do botão "Começar Jejum"   |
| `#C7C6D4` | 100%      | Texto de apoio                   |
| `#E2E2E9` | 100%      | Texto do link "Definir lembrete" |
| `#FFFFFF` | 100%      | Número "16h" e texto do botão    |
| `#FFFFFF` | 0.2%      | Destaque/borda sutil             |

### Tela 3 — Histórico de Jejum

| Hex       | Opacidade | Papel provável                          |
| --------- | --------- | --------------------------------------- |
| `#94A3B8` | 100%      | Label dos cards de estatística          |
| `#F8FAFC` | 100%      | Não identificado com certeza no recorte |
| `#FFFFFF` | 5%        | Overlay sutil sobre cards               |
| `#1E293B` | 100%      | Fundo dos cards de estatística          |
| `#F2F3FF` | 10%       | Tint sutil (glow do ícone calendário)   |
| `#4648D4` | 30%       | Glow do badge/pill selecionado          |
| `#FFFFFF` | 10%       | Borda sutil de cards                    |
| `#4648D4` | 20%       | Fundo do badge "16:8" (translúcido)     |
| `#C0C1FF` | 100%      | Ícone calendário                        |
| `#CBD5E1` | 100%      | Texto "X% da meta"                      |
| `#10B981` | 10%       | Glow do círculo de check                |
| `#34D399` | 80%       | Fundo do círculo de check               |
| `#4648D4` | 100%      | Pill de mês selecionado                 |
| `#BA1A1A` | 100%      | Texto/ícone "Interrompido"              |
| `#FFFFFF` | 100%      | Números e valores principais            |
| `#0F172A` | 100%      | Fundo da tela                           |
| `#0F172A` | 80%       | Superfície de card sobre o fundo        |
| `#10B981` | 20%       | Tom alternativo de verde                |
| `#34D399` | 100%      | Ícone de check (sólido)                 |
| Linear    | 100%      | Gradiente linear                        |
| `#6B7280` | 100%      | Pills de mês não selecionados           |
| Linear    | 100%      | Gradiente linear (2ª instância)         |
| `#FD761A` | 100%      | Ícone de chama (sequência)              |
| `#FFDAD6` | 20%       | Fundo do círculo "X" (interrompido)     |
