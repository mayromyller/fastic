# Etapa 07 — Tela 2: Jejum Ativo (Cronômetro)

## Objetivo

Implementar a `ActiveFastScreen` completa: `FastingRing` (SVG animado com Reanimated), display de tempo, botão "Começar Jejum", e link "Definir lembrete". Suportar estados "preparação" e "em andamento".

## Pré-requisitos

- [ ] Etapa 04 concluída → `04-navigation.md`
- [ ] Etapa 05 concluída → `05-shared-components.md`

## Arquivos a criar/modificar

| Arquivo                                         | Ação      | Descrição                                       |
| ----------------------------------------------- | --------- | ----------------------------------------------- |
| `src/features/active-fast/ActiveFastScreen.tsx` | Criar     | Tela completa: ring + timer + botão             |
| `src/features/active-fast/FastingRing.tsx`      | Criar     | Anel SVG com progresso animado                  |
| `src/features/active-fast/ReminderSheet.tsx`    | Criar     | BottomSheet Expo UI com Switch + DateTimePicker |
| `src/features/active-fast/useActiveFast.ts`     | Criar     | Hook: estado do jejum, timer, start/stop        |
| `app/jejum-ativo.tsx`                           | Modificar | Substituir placeholder por ActiveFastScreen     |

## Implementação

### 1. Hook de jejum ativo

```ts
// src/features/active-fast/useActiveFast.ts
import { useState, useEffect, useRef } from "react";
import { useRow } from "tinybase/ui-react";
import { store } from "../../store/store";
import type { SessionRow } from "../../store/schema";

type FastStatus = "preparing" | "active" | "completed";

export function useActiveFast(protocolId: string) {
  const protocol = useRow("protocols", protocolId);
  const [status, setStatus] = useState<FastStatus>("preparing");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  const targetMs = ((protocol?.fastHours as number) || 16) * 60 * 60 * 1000;

  const startFast = () => {
    const id = `session-${Date.now()}`;
    const now = Date.now();
    startTimeRef.current = now;

    const session: SessionRow = {
      protocolId,
      startedAt: now,
      endedAt: null,
      targetDurationMs: targetMs,
      actualDurationMs: null,
      status: "active",
    };

    store.setRow("sessions", id, session);
    setSessionId(id);
    setStatus("active");
    setElapsedMs(0);

    intervalRef.current = setInterval(() => {
      setElapsedMs(Date.now() - now);
    }, 60000); // update every minute
  };

  const stopFast = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (sessionId) {
      const now = Date.now();
      const existingSession = store.getRow("sessions", sessionId) as SessionRow;
      store.setRow("sessions", sessionId, {
        ...existingSession,
        endedAt: now,
        actualDurationMs: now - existingSession.startedAt,
        status: "completed",
      });
    }

    setStatus("completed");
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const progress = Math.min(elapsedMs / targetMs, 1);
  const remainingMs = Math.max(targetMs - elapsedMs, 0);

  return {
    protocol,
    status,
    progress,
    elapsedMs,
    remainingMs,
    targetMs,
    startFast,
    stopFast,
  };
}
```

### 2. FastingRing (SVG + Reanimated)

```tsx
// src/features/active-fast/FastingRing.tsx
import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
  useAnimatedStyle,
} from "react-native-reanimated";
import { Box, Text } from "../../theme/components";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const RADIUS = 140;
const STROKE = 14;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface FastingRingProps {
  progress: number;
  label: string;
  timeDisplay: string;
  isActive?: boolean;
}

export function FastingRing({ progress, label, timeDisplay, isActive = false }: FastingRingProps) {
  const progressValue = useSharedValue(0);
  const glowOpacity = useSharedValue(0.25);

  // Atualizar progresso com animação
  useEffect(() => {
    progressValue.value = withTiming(progress, {
      duration: 800,
      easing: Easing.out(Easing.cubic),
    });
  }, [progress]);

  // Glow pulse quando ativo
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

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: CIRCUMFERENCE * (1 - progressValue.value),
  }));

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: glowOpacity.value,
  }));

  const ringSize = (RADIUS + STROKE) * 2;

  return (
    <Box alignItems="center" justifyContent="center">
      <Animated.View
        style={[
          {
            width: ringSize,
            height: ringSize,
            shadowColor: "#BCC2FF",
            shadowRadius: 24,
            shadowOffset: { width: 0, height: 0 },
          },
          glowStyle,
        ]}
      >
        <Svg width={ringSize} height={ringSize}>
          {/* Trilha de fundo */}
          <Circle
            cx={RADIUS + STROKE}
            cy={RADIUS + STROKE}
            r={RADIUS}
            stroke="#2B2C37"
            strokeWidth={STROKE}
            fill="none"
          />
          {/* Progresso */}
          <AnimatedCircle
            cx={RADIUS + STROKE}
            cy={RADIUS + STROKE}
            r={RADIUS}
            stroke="#BCC2FF"
            strokeWidth={STROKE}
            fill="none"
            strokeDasharray={CIRCUMFERENCE}
            animatedProps={animatedProps}
            strokeLinecap="round"
            transform={`rotate(-90 ${RADIUS + STROKE} ${RADIUS + STROKE})`}
          />
        </Svg>
      </Animated.View>

      {/* Centro do anel */}
      <Box position="absolute" alignItems="center">
        <Text variant="overline" color="brandPrimaryLight">
          {label}
        </Text>
        <Text variant="heroNumber" marginTop="xs">
          {timeDisplay}
        </Text>
      </Box>
    </Box>
  );
}
```

### 3. Tela principal

```tsx
// src/features/active-fast/ActiveFastScreen.tsx
import { SafeAreaView } from "react-native-safe-area-context";
import { Box, Text } from "../../theme/components";
import { FastingRing } from "./FastingRing";
import { ReminderSheet } from "./ReminderSheet";
import { PrimaryButton } from "../../components/PrimaryButton";
import { useActiveFast } from "./useActiveFast";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Play, Square, Bell, History } from "lucide-react-native";
import { Pressable } from "react-native";
import { useState } from "react";

function formatTime(ms: number): string {
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

export function ActiveFastScreen() {
  const { protocolId } = useLocalSearchParams<{ protocolId: string }>();
  const router = useRouter();
  const { protocol, status, progress, remainingMs, startFast, stopFast } =
    useActiveFast(protocolId);
  const [showReminder, setShowReminder] = useState(false);

  const isPreparing = status === "preparing";
  const timeDisplay = isPreparing
    ? `${(protocol?.fastHours as number) || 16}h`
    : formatTime(remainingMs);
  const ringLabel = isPreparing ? "PRÓXIMO JEJUM" : "EM ANDAMENTO";

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Box
        flex={1}
        bg="mainBackground"
        paddingHorizontal="xl"
        justifyContent="center"
        alignItems="center"
      >
        {/* Botão histórico no canto superior */}
        <Box position="absolute" top={60} right={24}>
          <Pressable onPress={() => router.push("/historico")}>
            <Box
              width={40}
              height={40}
              borderRadius="pill"
              backgroundColor="backgroundElevated"
              justifyContent="center"
              alignItems="center"
            >
              <History size={20} color="#E2E2E9" />
            </Box>
          </Pressable>
        </Box>

        <FastingRing
          progress={progress}
          label={ringLabel}
          timeDisplay={timeDisplay}
          isActive={status === "active"}
        />

        <Text variant="body" textAlign="center" marginTop="xxl" maxWidth="85%">
          Prepare-se para o seu período de jejum. Mantenha-se hidratado.
        </Text>

        <Box marginTop="xxl" width="100%">
          {isPreparing ? (
            <PrimaryButton label="Começar Jejum" icon={Play} onPress={startFast} />
          ) : (
            <PrimaryButton
              label="Encerrar Jejum"
              icon={Square}
              onPress={stopFast}
              variant="danger"
            />
          )}
        </Box>

        <Box flexDirection="row" alignItems="center" gap="xs" marginTop="l">
          <Pressable onPress={() => setShowReminder(true)}>
            <Box flexDirection="row" alignItems="center" gap="xs">
              <Bell size={16} color="#E2E2E9" />
              <Text variant="linkLabel" color="textSecondary">
                Definir lembrete
              </Text>
            </Box>
          </Pressable>
        </Box>

        <ReminderSheet visible={showReminder} onDismiss={() => setShowReminder(false)} />
      </Box>
    </SafeAreaView>
  );
}
```

### 4. Sheet "Definir Lembrete" (Expo UI — Switch + DateTimePicker)

Segundo a seção 9 do project.md, o Switch e o DateTimePicker usam `@expo/ui` porque são controles nativos do sistema que o usuário já reconhece. Todo componente Expo UI deve estar dentro de um `Host`.

```tsx
// src/features/active-fast/ReminderSheet.tsx
import { Host } from "@expo/ui/jetpack-compose";
import { BottomSheet } from "@expo/ui/jetpack-compose/BottomSheet";
import { Switch } from "@expo/ui/jetpack-compose/Switch";
import { DateTimePicker } from "@expo/ui/jetpack-compose/DateTimePicker";
import { Box, Text } from "../../theme/components";
import { useState } from "react";

interface ReminderSheetProps {
  visible: boolean;
  onDismiss: () => void;
}

export function ReminderSheet({ visible, onDismiss }: ReminderSheetProps) {
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState(new Date());

  return (
    <Host style={{ flex: 1 }}>
      <BottomSheet visible={visible} onDismiss={onDismiss}>
        <Box padding="xl" gap="l">
          <Text variant="screenTitle" style={{ fontSize: 24 }}>
            Lembrete
          </Text>

          <Box flexDirection="row" justifyContent="space-between" alignItems="center">
            <Text variant="body">Ativar lembrete</Text>
            <Switch value={reminderEnabled} onValueChange={setReminderEnabled} />
          </Box>

          {reminderEnabled && (
            <Box gap="m">
              <Text variant="body" color="textMuted">
                Horário do lembrete
              </Text>
              <DateTimePicker
                value={reminderTime}
                mode="time"
                onChange={(date) => setReminderTime(date)}
              />
            </Box>
          )}
        </Box>
      </BottomSheet>
    </Host>
  );
}
```

**Nota sobre `Host`:** Todo componente `@expo/ui` precisa estar dentro de um `Host` (obrigatório pela lib). O `Host` cria o container Jetpack Compose. Ao integrar dentro de uma tela Restyle, isole-o num container próprio para não misturar o modelo de layout do Compose com o do Yoga.

### 5. Atualizar rota

```tsx
// app/jejum-ativo.tsx
import { ActiveFastScreen } from "../src/features/active-fast/ActiveFastScreen";

export default function ActiveFast() {
  return <ActiveFastScreen />;
}
```

## Validação

```bash
npx expo start
# Navegar de Tela 1 → Tela 2 (tocar em um card)
# Verificar:
# - Ring SVG renderiza com trilha escura e anel indigo
# - "PRÓXIMO JEJUM" + "16h" no centro
# - Botão "Começar Jejum" roxo com ícone Play
# - Link "Definir lembrete" com ícone Bell
# - Botão histórico no canto superior direito
# - Tocar "Começar Jejum": ring começa a preencher, texto muda para countdown
# - Tocar "Encerrar Jejum": sessão salva no store
```

Checklist:

- [ ] Ring renderiza com 300-320dp de diâmetro
- [ ] Trilha de fundo em `#2B2C37`
- [ ] Anel de progresso em `#BCC2FF` com glow
- [ ] Centro mostra "PRÓXIMO JEJUM" + hora do protocolo
- [ ] Botão "Começar Jejum" funciona e cria sessão no store
- [ ] Após iniciar, ring preenche progressivamente
- [ ] Countdown atualiza a cada minuto
- [ ] "Encerrar Jejum" salva sessão com status "completed"
- [ ] Botão tem scale-down no press (Reanimated)
- [ ] Glow pulse visível quando jejum está ativo
- [ ] Botão histórico navega para `/historico`
- [ ] Link "Definir lembrete" abre BottomSheet Expo UI
- [ ] Switch nativo do Android funciona (toggle on/off)
- [ ] DateTimePicker nativo aparece ao ativar lembrete
- [ ] BottomSheet tem gestos nativos (swipe down para fechar)

## Referências do project.md

- Seção 7.2 — Tela 2 completa (FastingRing, estados, botão)
- Seção 8 — Animações: anel de progresso, botão
- Seção 6 — Navegação: ícone histórico no header da Tela 2
- Seção 9 — Expo UI: Switch (lembrete), DateTimePicker (horário), BottomSheet (container)

## Docs MCP (Context7)

```bash
# react-native-svg: Circle, strokeDasharray, strokeDashoffset
ctx7 library react-native-svg
ctx7 docs /react-native-svg/docs "Circle strokeDasharray strokeDashoffset animated"

# Reanimated: useAnimatedProps, withTiming, withRepeat, withSequence
ctx7 docs /react-native-reanimated/docs "useAnimatedProps withTiming withRepeat withSequence pulse loop"

# TinyBase: useRow para buscar protocolo
ctx7 docs /tinybase/docs "useRow getRow setRow sessions table"

# Expo UI: Switch, DateTimePicker, BottomSheet, Host
ctx7 library @expo/ui
ctx7 docs /expo/docs "expo ui jetpack compose Switch DateTimePicker BottomSheet Host Android"
```

## Próximo passo

→ [08-tela3-historico.md](08-tela3-historico.md)
