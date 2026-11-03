# Etapa 05 — Componentes Compartilhados

## Objetivo

Implementar os componentes reutilizáveis `PrimaryButton` e `IconCircle` usados em múltiplas telas, seguindo os design tokens do tema Restyle.

## Pré-requisitos

- [ ] Etapa 02 concluída → `02-theme-restyle.md`

## Arquivos a criar/modificar

| Arquivo                            | Ação  | Descrição                                        |
| ---------------------------------- | ----- | ------------------------------------------------ |
| `src/components/PrimaryButton.tsx` | Criar | Botão pill roxo com ícone, variant `buttonLabel` |
| `src/components/IconCircle.tsx`    | Criar | Círculo colorido com ícone lucide centralizado   |
| `src/components/iconColors.ts`     | Criar | Helper de mapeamento accent → cores              |

## Implementação

### 1. Mapeamento de cores por accent

```ts
// src/components/iconColors.ts
export const accentColors: Record<string, { bg: string; fg: string }> = {
  indigo: { bg: "iconBgIndigo", fg: "iconFgIndigo" },
  orange: { bg: "iconBgOrange", fg: "iconFgOrange" },
  teal: { bg: "iconBgTeal", fg: "iconFgTeal" },
  muted: { bg: "cardBorderDefault", fg: "textMuted" },
};
```

### 2. IconCircle

```tsx
// src/components/IconCircle.tsx
import { Box } from "../theme/components";
import type { LucideIcon } from "lucide-react-native";

interface IconCircleProps {
  icon: LucideIcon;
  bgColor: string;
  fgColor: string;
  size?: number;
}

export function IconCircle({ icon: Icon, bgColor, fgColor, size = 64 }: IconCircleProps) {
  return (
    <Box
      width={size}
      height={size}
      borderRadius="pill"
      backgroundColor={bgColor}
      justifyContent="center"
      alignItems="center"
    >
      <Icon size={size * 0.5} color={fgColor} />
    </Box>
  );
}
```

### 3. PrimaryButton

```tsx
// src/components/PrimaryButton.tsx
import { Pressable } from "react-native";
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";
import { Box, Text } from "../theme/components";
import type { LucideIcon } from "lucide-react-native";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface PrimaryButtonProps {
  label: string;
  icon?: LucideIcon;
  onPress: () => void;
  variant?: "primary" | "danger";
}

export function PrimaryButton({
  label,
  icon: Icon,
  onPress,
  variant = "primary",
}: PrimaryButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const bgColor = variant === "danger" ? "danger" : "brandPrimary";

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.97);
      }}
      onPressOut={() => {
        scale.value = withSpring(1);
      }}
      style={animatedStyle}
    >
      <Box
        bg={bgColor}
        borderRadius="pill"
        paddingVertical="m"
        paddingHorizontal="xl"
        flexDirection="row"
        alignItems="center"
        justifyContent="center"
        gap="s"
        minHeight={56}
      >
        {Icon && <Icon size={20} color="#FFFFFF" />}
        <Text variant="buttonLabel">{label}</Text>
      </Box>
    </AnimatedPressable>
  );
}
```

## Validação

```tsx
// Teste isolado em qualquer tela:
import { PrimaryButton } from "../src/components/PrimaryButton";
import { IconCircle } from "../src/components/IconCircle";
import { Play, Clock } from "lucide-react-native";

<Box flex={1} bg="mainBackground" padding="xl" gap="l" justifyContent="center">
  <IconCircle icon={Clock} bgColor="iconBgIndigo" fgColor="iconFgIndigo" />
  <PrimaryButton label="Começar Jejum" icon={Play} onPress={() => {}} />
  <PrimaryButton label="Encerrar" icon={Play} onPress={() => {}} variant="danger" />
</Box>;
```

Checklist:

- [ ] `IconCircle` renderiza círculo de 64dp com ícone centralizado
- [ ] `PrimaryButton` mostra fundo roxo, texto branco, ícone à esquerda
- [ ] `PrimaryButton` com `variant="danger"` mostra fundo vermelho
- [ ] Press no `PrimaryButton` faz scale-down suave (Reanimated)
- [ ] Cores do `accentColors` mapeiam corretamente para os tokens do tema

## Referências do project.md

- Seção 7.1 — `IconCircle`: 64dp, marginBottom `m`
- Seção 7.2 — Botão "Começar Jejum": pill, 56dp altura, ícone Play
- Seção 10 — Ícones lucide-react-native

## Docs MCP (Context7)

```bash
# Lucide icons
ctx7 library lucide-react-native
ctx7 docs /lucide-react-native/docs "icons list Play Clock Flame Zap Brain"

# Reanimated: Animated.createAnimatedComponent, useSharedValue
ctx7 docs /react-native-reanimated/docs "createAnimatedComponent useSharedValue withSpring press animation"
```

## Próximo passo

→ [06-tela1-protocolo.md](06-tela1-protocolo.md)
