# Etapa 09 — Animações Reanimated

## Objetivo

Polir todas as animações cross-screen conforme seção 8 do project.md: stagger de entrada, scale no press, glow pulse no ring, e animações de lista.

## Pré-requisitos

- [ ] Etapa 06 concluída → `06-tela1-protocolo.md`
- [ ] Etapa 07 concluída → `07-tela2-jejum-ativo.md`
- [ ] Etapa 08 concluída → `08-tela3-historico.md`

## Arquivos a modificar

| Arquivo                                                       | Mudança                                                   |
| ------------------------------------------------------------- | --------------------------------------------------------- |
| `src/features/protocol-selection/ProtocolSelectionScreen.tsx` | Verificar `entering={FadeInDown.delay(i * 40)}` nos cards |
| `src/features/protocol-selection/ProtocolCard.tsx`            | Verificar animação scale no press                         |
| `src/features/active-fast/FastingRing.tsx`                    | Verificar glow pulse while active                         |
| `src/features/active-fast/ActiveFastScreen.tsx`               | Verificar transição preparação → ativo                    |
| `src/features/history/HistoryEntryCard.tsx`                   | Verificar `entering={FadeIn}` por item                    |
| `src/features/history/HistoryScreen.tsx`                      | Verificar animação de Layout ao inserir itens             |

## Implementação

> **Nota:** Muitas animações já foram incluídas nas etapas 06-08. Esta etapa serve para validar, polir e adicionar animações que podem ter ficado faltando.

### 1. Stagger de entrada (Tela 1) — Ja implementado

Verificar em `ProtocolSelectionScreen.tsx`:

```tsx
<Animated.View
  key={id}
  entering={FadeInDown.delay(index * 40).duration(400)}
  style={{ width: '48%' }}
>
  <ProtocolCard ... />
</Animated.View>
```

Se não estiver presento, adicionar.

### 2. Animação de seleção (Tela 1) — Adicionar se necessário

Em `ProtocolCard.tsx`, animar a transição de seleção:

```tsx
import { useEffect } from "react";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from "react-native-reanimated";

// Dentro do componente:
const borderColor = useSharedValue(isSelected ? "#8B8DF2" : "#33364D");
const shadowOp = useSharedValue(isSelected ? 0.3 : 0);

useEffect(() => {
  borderColor.value = withTiming(isSelected ? "#8B8DF2" : "#33364D", { duration: 220 });
  shadowOp.value = withTiming(isSelected ? 0.3 : 0, { duration: 220 });
}, [isSelected]);
```

### 3. Glow pulse no ring (Tela 2) — Ja implementado

Verificar em `FastingRing.tsx`:

```tsx
useEffect(() => {
  if (isActive) {
    glowOpacity.value = withRepeat(
      withSequence(withTiming(0.45, { duration: 2000 }), withTiming(0.25, { duration: 2000 })),
      -1,
      true,
    );
  } else {
    glowOpacity.value = withTiming(0.25, { duration: 300 });
  }
}, [isActive]);
```

### 4. Transição preparação → ativo (Tela 2) — Adicionar se necessário

Em `ActiveFastScreen.tsx`, envolver o ring em Animated.View:

```tsx
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

<Animated.View
  key={status}
  entering={FadeIn.duration(500)}
  exiting={FadeOut.duration(300)}
>
  <FastingRing ... />
</Animated.View>
```

### 5. Animação de lista (Tela 3) — Ja implementado

Verificar em `HistoryScreen.tsx`:

```tsx
<Animated.View entering={FadeIn.duration(300)}>
  <HistoryEntryCard ... />
</Animated.View>
```

### 6. Layout animation na FlatList (Tela 3) — Opcional

Se a FlatList precisa de animação ao trocar de mês, usar `Animated.FlatList`:

```tsx
import Animated from 'react-native-reanimated';

<Animated.FlatList
  data={monthSessions}
  itemLayoutAnimation={FadeIn.duration(300)}
  ...
/>
```

### 7. Scale no botão "Começar Jejum" — Ja implementado

Verificar em `PrimaryButton.tsx`:

```tsx
onPressIn={() => { scale.value = withSpring(0.97); }}
onPressOut={() => { scale.value = withSpring(1); }}
```

## Validação

```bash
npx expo start
# Verificar em cada tela:

# Tela 1:
# - Cards aparecem com stagger (fade + translateY)
# - Selecionar card anima border/glow em ~220ms
# - Press faz scale 0.97 → spring 1

# Tela 2:
# - Ring aparece com fade ao entrar na tela
# - Glow pulsa suavemente enquanto jejum ativo
# - Transição preparação → ativo tem fade

# Tela 3:
# - Cards da lista aparecem com fade
# - Trocar de mês anima a lista
```

Checklist:

- [ ] Tela 1: stagger de entrada com `FadeInDown.delay(i * 40)`
- [ ] Tela 1: seleção anima borderColor + shadowOpacity com `withTiming(220ms)`
- [ ] Tela 1: press anima scale com `withSpring`
- [ ] Tela 2: glow pulse entre 0.25–0.45 em loop lento
- [ ] Tela 2: transição fade ao mudar de estado
- [ ] Tela 3: cada item entra com `FadeIn`
- [ ] Tela 3: Layout animation ao trocar de mês
- [ ] Todas animações smooth a 60fps

## Referências do project.md

- Seção 8 — Animações (Reanimated) — checklist completo

## Docs MCP (Context7)

```bash
# Reanimated: Layout Animations (FadeInDown, entering, exiting)
ctx7 docs /react-native-reanimated/docs "FadeInDown FadeIn FadeOut entering exiting layout animations"

# Reanimated: useAnimatedStyle, withTiming, withSpring
ctx7 docs /react-native-reanimated/docs "useAnimatedStyle withTiming withSpring border animation"

# Reanimated: shared values, useEffect sync
ctx7 docs /react-native-reanimated/docs "useSharedValue useEffect sync animation loop pulse"
```

## Próximo passo

→ [10-integracao-final.md](10-integracao-final.md)
