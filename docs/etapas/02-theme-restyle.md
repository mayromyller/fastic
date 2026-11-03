# Etapa 02 — Tema Restyle + Design Tokens

## Objetivo

Implementar o tema completo do `@shopify/restyle` com cores, tipografia, espaçamento, border-radii, textVariants e cardVariants conforme seção 4 do project.md. Exportar componentes `Box`, `Text` e `Card` tipados.

## Pré-requisitos

- [ ] Etapa 01 concluída → `01-setup-expo.md`

## Arquivos a criar/modificar

| Arquivo                   | Ação  | Descrição                                                                        |
| ------------------------- | ----- | -------------------------------------------------------------------------------- |
| `src/theme/theme.ts`      | Criar | Tema completo: palette, colors, spacing, borderRadii, textVariants, cardVariants |
| `src/theme/components.ts` | Criar | Box, Text, Card exportados com tipagem do tema                                   |
| `src/theme/fonts.ts`      | Criar | Carregamento das fontes Plus Jakarta Sans + Hanken Grotesk                       |

## Implementação

### 1. Carregar fontes customizadas

```ts
// src/theme/fonts.ts
import { useFonts, PlusJakartaSans_800ExtraBold } from "@expo-google-fonts/plus-jakarta-sans";
import {
  HankenGrotesk_400Regular,
  HankenGrotesk_500Medium,
  HankenGrotesk_700Bold,
} from "@expo-google-fonts/hanken-grotesk";

export function useCustomFonts() {
  const [loaded, error] = useFonts({
    PlusJakartaSans_800ExtraBold,
    HankenGrotesk_400Regular,
    HankenGrotesk_500Medium,
    HankenGrotesk_700Bold,
  });

  return { loaded, error };
}
```

### 2. Criar tema Restyle

Copiar o conteúdo completo da seção 4 do project.md para `src/theme/theme.ts`:

- **Palette**: todas as cores (mainBackground, indigo, orange, teal, green, red, neutros)
- **Colors**: mapeamento semanticamente nomeado
- **Spacing**: `xxs: 4` até `xxxl: 40`
- **BorderRadii**: `s: 12` até `pill: 999`
- **TextVariants**: mapear `fontFamily` correto para cada variante
  - `screenTitle`, `heroNumber`, `statNumber`, `cardValue` → `PlusJakartaSans_800ExtraBold`
  - Demais → `HankenGrotesk_400Regular` / `_500Medium` / `_700Bold`
- **CardVariants**: `defaults`, `selected`, `muted`, `stat`

```ts
// src/theme/theme.ts
import { createTheme } from "@shopify/restyle";

const palette = {
  mainBackground: "#0F111A",
  backgroundElevated: "#1A1C29",
  cardDefault: "#2B2E42",
  cardMuted: "#272A3D",
  cardBorderDefault: "#33364D",
  statCardBackground: "#1E293B",
  ringTrackBackground: "#2B2C37",

  indigo50: "#E1E0FF",
  indigo100: "#C0C1FF",
  indigoRing: "#BCC2FF",
  indigoBorder: "#8B8DF2",
  indigoButton: "#6063EE",
  indigoPill: "#4648D4",

  orangeIconBg: "#FFDBCA",
  orangeIconFg: "#9D4300",
  orangeStreak: "#FD761A",

  tealIconBg: "#ACEDFF",
  tealIconFg: "#006577",

  greenBg: "#34D399",
  green: "#10B981",

  redBg: "#FFDAD6",
  red: "#BA1A1A",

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
    statLabel: { fontSize: 14, fontWeight: "500", color: "textMuted" },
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

### 3. Criar componentes tipados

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

### 4. Mapeamento de fontes por variante

| textVariant   | fontFamily                   | fontWeight | Uso                              |
| ------------- | ---------------------------- | ---------- | -------------------------------- |
| `screenTitle` | PlusJakartaSans_800ExtraBold | 800        | Títulos de tela                  |
| `heroNumber`  | PlusJakartaSans_800ExtraBold | 800        | Número grande do ring            |
| `statNumber`  | PlusJakartaSans_800ExtraBold | 800        | Stats do histórico               |
| `cardValue`   | PlusJakartaSans_800ExtraBold | 800        | Valores nos cards                |
| `overline`    | HankenGrotesk_700Bold        | 700        | Labels uppercase                 |
| `body`        | HankenGrotesk_400Regular     | 400        | Texto corrido                    |
| `badge`       | HankenGrotesk_700Bold        | 700        | Badges de protocolo              |
| `buttonLabel` | HankenGrotesk_700Bold        | 700        | Botões                           |
| `linkLabel`   | HankenGrotesk_500Medium      | 500        | Links secundários                |
| `statLabel`   | HankenGrotesk_500Medium      | 500        | Labels dos stats (NÃO uppercase) |

## Validação

```tsx
// No app, renderizar:
<Box bg="mainBackground" flex={1} padding="xl">
  <Text variant="screenTitle">Teste</Text>
  <Text variant="heroNumber">16h</Text>
  <Card variant="selected">
    <Text variant="cardValue">16:8</Text>
    <Text variant="overline">INTERMEDIÁRIO</Text>
  </Card>
</Box>
```

Checklist:

- [ ] Fundo renderiza com cor `#0F111A`
- [ ] Título usa Plus Jakarta Sans (verificar visualmente)
- [ ] Card com variant `selected` mostra borda indigo + glow
- [ ] Card com variant `muted` tem opacidade reduzida
- [ ] Todos os textVariant estão com fontFamily mapeado corretamente

## Referências do project.md

- Seção 4 — Design tokens (código completo do tema)
- Seção 4 — Fontes (mapeamento por tela e variante)

## Docs MCP (Context7)

```bash
# Restyle: createTheme, createVariant, cardVariants
ctx7 library @shopify/restyle
ctx7 docs /shopify/restyle/docs "createTheme createVariant cardVariants dark theme TypeScript"

# Fontes Expo
ctx7 docs /expo/docs "expo-font load fonts custom google fonts"
```

## Próximo passo

→ [03-store-tinybase.md](03-store-tinybase.md)
