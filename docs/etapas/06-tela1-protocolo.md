# Etapa 06 — Tela 1: Seleção de Protocolo

## Objetivo

Implementar a `ProtocolSelectionScreen` completa: grid 2x3 de `ProtocolCard` com dados do store, card "16:8" pré-selecionado, animação de seleção, e navegação para Tela 2 ao tocar em um card.

## Pré-requisitos

- [ ] Etapa 04 concluída → `04-navigation.md`
- [ ] Etapa 05 concluída → `05-shared-components.md`

## Arquivos a criar/modificar

| Arquivo                                                       | Ação      | Descrição                                              |
| ------------------------------------------------------------- | --------- | ------------------------------------------------------ |
| `src/features/protocol-selection/ProtocolSelectionScreen.tsx` | Criar     | Tela principal: SafeAreaView + ScrollView + grid       |
| `src/features/protocol-selection/ProtocolCard.tsx`            | Criar     | Card individual com IconCircle, valor, label           |
| `src/features/protocol-selection/CustomProtocolSheet.tsx`     | Criar     | BottomSheet Expo UI para criar protocolo personalizado |
| `src/features/protocol-selection/useProtocolSelection.ts`     | Criar     | Hook: estado de seleção + navegação                    |
| `app/index.tsx`                                               | Modificar | Substituir placeholder por ProtocolSelectionScreen     |

## Implementação

### 1. Mapeamento de ícones

```ts
// src/features/protocol-selection/protocolIcons.ts
import { Sun, Clock, Flame, Zap, Brain, SlidersHorizontal } from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";

export const protocolIconMap: Record<string, LucideIcon> = {
  Sun,
  Clock,
  Flame,
  Zap,
  Brain,
  SlidersHorizontal,
};
```

### 2. Hook de seleção

```ts
// src/features/protocol-selection/useProtocolSelection.ts
import { useState } from "react";
import { useRouter } from "expo-router";

export function useProtocolSelection() {
  const [selectedId, setSelectedId] = useState<string>("protocol-2"); // 16:8 pré-selecionado
  const router = useRouter();

  const selectProtocol = (protocolId: string) => {
    setSelectedId(protocolId);
  };

  const startFast = () => {
    router.push({ pathname: "/jejum-ativo", params: { protocolId: selectedId } });
  };

  return { selectedId, selectProtocol, startFast };
}
```

### 3. ProtocolCard

```tsx
// src/features/protocol-selection/ProtocolCard.tsx
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  useEffect,
} from "react-native-reanimated";
import { Box, Text, Card } from "../../theme/components";
import { IconCircle } from "../../components/IconCircle";
import { accentColors } from "../../components/iconColors";
import { protocolIconMap } from "./protocolIcons";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ProtocolCardProps {
  id: string;
  label: string;
  levelLabel: string;
  iconName: string;
  accent: string;
  isSelected: boolean;
  onPress: (id: string) => void;
}

export function ProtocolCard({
  id,
  label,
  levelLabel,
  iconName,
  accent,
  isSelected,
  onPress,
}: ProtocolCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const Icon = protocolIconMap[iconName] || protocolIconMap.Clock;
  const colors = accentColors[accent] || accentColors.muted;
  const isCustom = accent === "muted";

  return (
    <AnimatedPressable
      onPressIn={() => {
        scale.value = withSpring(0.97);
      }}
      onPressOut={() => {
        scale.value = withSpring(1);
      }}
      onPress={() => onPress(id)}
      style={animatedStyle}
    >
      <Card
        variant={isSelected ? "selected" : isCustom ? "muted" : "defaults"}
        style={isSelected ? styles.selectedGlow : undefined}
        alignItems="center"
        minHeight={160}
      >
        <IconCircle icon={Icon} bgColor={colors.bg} fgColor={colors.fg} size={64} />
        <Text variant="cardValue" marginTop="m">
          {label}
        </Text>
        <Text variant="overline" marginTop="xs">
          {levelLabel}
        </Text>
      </Card>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  selectedGlow: {
    shadowColor: "#8B8DF2",
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
});
```

### 4. Tela principal

```tsx
// src/features/protocol-selection/ProtocolSelectionScreen.tsx
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Box, Text } from "../../theme/components";
import { ProtocolCard } from "./ProtocolCard";
import { useProtocolSelection } from "./useProtocolSelection";
import { useTable } from "tinybase/ui-react";
import Animated, { FadeInDown } from "react-native-reanimated";

export function ProtocolSelectionScreen() {
  const { selectedId, selectProtocol } = useProtocolSelection();
  const protocols = useTable("protocols");

  const protocolIds = Object.keys(protocols);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Box flex={1} bg="mainBackground" paddingHorizontal="xl">
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text variant="screenTitle" marginTop="xl">
            Escolha um jejum
          </Text>
          <Text variant="screenSubtitle" marginTop="xs" marginBottom="xl">
            Selecione a janela de jejum que melhor se adapta à sua rotina hoje.
          </Text>

          <Box flexDirection="row" flexWrap="wrap" gap="m" justifyContent="space-between">
            {protocolIds.map((id, index) => {
              const p = protocols[id] as any;
              return (
                <Animated.View
                  key={id}
                  entering={FadeInDown.delay(index * 40).duration(400)}
                  style={{ width: "48%" }}
                >
                  <ProtocolCard
                    id={id}
                    label={p.label}
                    levelLabel={p.levelLabel}
                    iconName={p.iconName}
                    accent={p.accent}
                    isSelected={selectedId === id}
                    onPress={selectProtocol}
                  />
                </Animated.View>
              );
            })}
          </Box>
        </ScrollView>
      </Box>
    </SafeAreaView>
  );
}
```

### 5. Sheet "Personalizado" (Expo UI BottomSheet)

O card "Personalizado" ao ser tocado abre um BottomSheet nativo do Android com campos Restyle dentro. Segundo a seção 9 do project.md, o container usa Expo UI e os campos internos usam Restyle.

```tsx
// src/features/protocol-selection/CustomProtocolSheet.tsx
import { Host } from "@expo/ui/jetpack-compose";
import { BottomSheet } from "@expo/ui/jetpack-compose/BottomSheet";
import { Box, Text } from "../../theme/components";
import { PrimaryButton } from "../../components/PrimaryButton";
import { useState } from "react";
import { Pressable } from "react-native";

interface CustomProtocolSheetProps {
  visible: boolean;
  onDismiss: () => void;
  onSave: (fastHours: number, eatHours: number) => void;
}

export function CustomProtocolSheet({ visible, onDismiss, onSave }: CustomProtocolSheetProps) {
  const [fastHours, setFastHours] = useState(16);
  const [eatHours, setEatHours] = useState(8);

  return (
    <Host style={{ flex: 1 }}>
      <BottomSheet visible={visible} onDismiss={onDismiss}>
        <Box padding="xl" gap="l">
          <Text variant="screenTitle" style={{ fontSize: 24 }}>
            Jejum Personalizado
          </Text>
          <Text variant="body">Defina as horas de jejum e alimentação.</Text>

          {/* Campos de entrada — usando Restyle + Pressable para +/- */}
          <Box gap="m">
            <Box flexDirection="row" justifyContent="space-between" alignItems="center">
              <Text variant="body">Horas de Jejum</Text>
              <Box flexDirection="row" alignItems="center" gap="m">
                <Pressable onPress={() => setFastHours(Math.max(1, fastHours - 1))}>
                  <Box
                    width={36}
                    height={36}
                    borderRadius="s"
                    backgroundColor="cardBackground"
                    justifyContent="center"
                    alignItems="center"
                  >
                    <Text variant="buttonLabel">-</Text>
                  </Box>
                </Pressable>
                <Text variant="statNumber" style={{ width: 48, textAlign: "center" }}>
                  {fastHours}
                </Text>
                <Pressable onPress={() => setFastHours(fastHours + 1)}>
                  <Box
                    width={36}
                    height={36}
                    borderRadius="s"
                    backgroundColor="cardBackground"
                    justifyContent="center"
                    alignItems="center"
                  >
                    <Text variant="buttonLabel">+</Text>
                  </Box>
                </Pressable>
              </Box>
            </Box>

            <Box flexDirection="row" justifyContent="space-between" alignItems="center">
              <Text variant="body">Horas de Alimentação</Text>
              <Box flexDirection="row" alignItems="center" gap="m">
                <Pressable onPress={() => setEatHours(Math.max(1, eatHours - 1))}>
                  <Box
                    width={36}
                    height={36}
                    borderRadius="s"
                    backgroundColor="cardBackground"
                    justifyContent="center"
                    alignItems="center"
                  >
                    <Text variant="buttonLabel">-</Text>
                  </Box>
                </Pressable>
                <Text variant="statNumber" style={{ width: 48, textAlign: "center" }}>
                  {eatHours}
                </Text>
                <Pressable onPress={() => setEatHours(Math.min(23, eatHours + 1))}>
                  <Box
                    width={36}
                    height={36}
                    borderRadius="s"
                    backgroundColor="cardBackground"
                    justifyContent="center"
                    alignItems="center"
                  >
                    <Text variant="buttonLabel">+</Text>
                  </Box>
                </Pressable>
              </Box>
            </Box>
          </Box>

          <PrimaryButton label="Salvar Protocolo" onPress={() => onSave(fastHours, eatHours)} />
        </Box>
      </BottomSheet>
    </Host>
  );
}
```

**Importante:** Todo componente `@expo/ui` deve estar dentro de um `Host` (obrigatório pela lib). Ao integrar dentro de uma tela Restyle, isole-o num container próprio para não misturar o modelo de layout do Compose com o do Yoga/Restyle.

### 6. Atualizar rota

```tsx
// app/index.tsx
import { ProtocolSelectionScreen } from "../src/features/protocol-selection/ProtocolSelectionScreen";

export default function ProtocolSelection() {
  return <ProtocolSelectionScreen />;
}
```

## Validação

```bash
npx expo start
# Verificar:
# - Grid 2 colunas x 3 linhas
# - Card "16:8" com borda indigo (pré-selecionado)
# - Card "Personalizado" com opacidade reduzida
# - Tocar em card altera seleção (borda + glow)
# - Tocar em card navega para /jejum-ativo?protocolId=protocol-X
# - Cards aparecem com stagger fade-in
```

Checklist:

- [ ] 6 cards renderizados em grid 2x3
- [ ] Card "16:8" aparece pré-selecionado com borda `#8B8DF2`
- [ ] Card "Personalizado" tem opacidade ~0.6 e não exibe valor numérico
- [ ] Label "CRIE O SEU" aparece no card Personalizado
- [ ] Tocar em card selecionado aplica scale 0.97 → spring 1
- [ ] Tocar em card navega para `/jejum-ativo` com `protocolId`
- [ ] Título usa fonte Plus Jakarta Sans
- [ ] Labels usam Hanken Grotesk uppercase
- [ ] Cards entram com `FadeInDown.delay(i * 40)`
- [ ] Tocar no card "Personalizado" abre BottomSheet Expo UI
- [ ] BottomSheet tem gestos nativos (swipe down para fechar)
- [ ] Campos de +/- para horas funcionam dentro do sheet
- [ ] BottomSheet está dentro de `Host` (obrigatório pelo @expo/ui)

## Referências do project.md

- Seção 7.1 — Tela 1 completa (ProtocolCard, grid, dados dos 6 cards)
- Seção 9 — Expo UI: BottomSheet (sheet "Personalizado")

## Docs MCP (Context7)

```bash
# Restyle: cardVariants, selected state
ctx7 docs /shopify/restyle/docs "cardVariants selected state variant props"

# TinyBase: useTable para listar protocolos
ctx7 docs /tinybase/docs "useTable hooks react provider"

# Reanimated: Layout Animations (FadeInDown)
ctx7 docs /react-native-reanimated/docs "FadeInDown layout animations entering"

# Expo UI: BottomSheet, Host
ctx7 library @expo/ui
ctx7 docs /expo/docs "expo ui jetpack compose BottomSheet Host Android"
```

## Próximo passo

→ [07-tela2-jejum-ativo.md](07-tela2-jejum-ativo.md)
