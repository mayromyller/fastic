import { useCallback, useEffect, useState } from "react";
import { BackHandler, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { History } from "lucide-react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { Box, Text } from "../../theme/components";
import type { ColorKey } from "../../theme/theme";
import { duration } from "../../theme/motion";
import { Button } from "../../components/button";
import { ConfirmDialog } from "../../components/confirm-dialog";
import { Digits } from "../../components/digits";
import { Dock } from "../../components/dock";
import { TopBar } from "../../components/top-bar";
import { formatDayTime, formatDurationShort, pad } from "../../utils/format";
import { FastingDial } from "./fasting-dial";
import { KeyValueRow } from "./key-value-row";
import { useActiveFast } from "./use-active-fast";

const HOUR_MS = 3_600_000;

function splitClock(ms: number): [string, string] {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  return [
    `${pad(totalSeconds / 3600)}:${pad((totalSeconds / 60) % 60)}`,
    `:${pad(totalSeconds % 60)}`,
  ];
}

const stateLabel = { preparing: "Próximo jejum", active: "Em andamento", completed: "Encerrado" };
const stateColor: Record<string, ColorKey> = {
  preparing: "inkMuted",
  active: "orangeInk",
  completed: "window",
};

export function ActiveFastScreen() {
  const { protocolId } = useLocalSearchParams<{ protocolId: string }>();
  const router = useRouter();
  const navigation = useNavigation();
  const {
    protocol,
    status,
    progress,
    elapsedMs,
    remainingMs,
    targetMs,
    startedAt,
    endedAt,
    startFast,
    stopFast,
  } = useActiveFast(protocolId);
  const [isScreenFocused, setIsScreenFocused] = useState(true);
  const [exitDialogVisible, setExitDialogVisible] = useState(false);

  useEffect(() => {
    const unsub = navigation.addListener("focus", () => setIsScreenFocused(true));
    const unsubBlur = navigation.addListener("blur", () => setIsScreenFocused(false));
    return () => {
      unsub();
      unsubBlur();
    };
  }, [navigation]);

  const goBack = useCallback(() => {
    if (status === "active") {
      setExitDialogVisible(true);
    } else if (router.canGoBack()) {
      router.back();
    }
  }, [status, router]);

  // Voltar do Android com jejum ativo e tela focada: pergunta se quer sair do app
  useEffect(() => {
    if (status !== "active" || !isScreenFocused) return;

    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      setExitDialogVisible(true);
      return true;
    });
    return () => sub.remove();
  }, [status, isScreenFocused]);

  const targetHours = targetMs / HOUR_MS;
  const now = Date.now();
  const [hm, seconds] =
    status === "preparing"
      ? [`${pad(targetHours)}:00`, ":00"]
      : splitClock(status === "active" ? remainingMs : elapsedMs);

  const sub =
    status === "preparing"
      ? `meta de ${targetHours} h`
      : status === "active"
        ? `restantes de ${targetHours} h`
        : "de jejum";

  const message =
    status === "preparing"
      ? "Beba água antes de começar. Durante o jejum, água, chá e café sem açúcar estão liberados."
      : status === "active"
        ? `Faltam ${formatDurationShort(remainingMs)} para a meta. Beba água ao longo do jejum.`
        : elapsedMs >= targetMs
          ? `Parabéns: você completou ${targetHours} h de jejum. Sua janela de alimentação está aberta.`
          : `Parabéns: você ficou ${formatDurationShort(elapsedMs)} em jejum, ${Math.floor(progress * 100)}% da meta.`;

  const start = startedAt ?? now;
  const firstKey = status === "preparing" ? "Se começar agora" : "Começou";
  const secondKey = status === "completed" ? "Encerrou" : "Meta";
  const secondValue = status === "completed" ? (endedAt ?? now) : start + targetMs;

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
      <Box flex={1} backgroundColor="ground">
        <TopBar
          title={(protocol?.label as string) || ""}
          onBack={goBack}
          action={{ icon: History, label: "Histórico", onPress: () => router.push("/historico") }}
        />
        <ScrollView showsVerticalScrollIndicator={false}>
          <Animated.View key={status} entering={FadeIn.duration(duration.slow)}>
            <FastingDial progress={progress} targetHours={targetHours} state={status}>
              <Text variant="label" color={stateColor[status]}>
                {stateLabel[status]}
              </Text>
              <Box flexDirection="row" alignItems="baseline" marginTop="s2" marginBottom="s1">
                <Digits value={hm} variant="timer" />
                <Digits value={seconds} variant="timerSeconds" color="inkMuted" />
              </Box>
              <Text variant="caption">{sub}</Text>
            </FastingDial>
          </Animated.View>

          <Box paddingHorizontal="s5" paddingTop="s4" paddingBottom="s4">
            <Text variant="bodyLg">{message}</Text>
            <Box marginTop="s6">
              <KeyValueRow
                items={[
                  { label: firstKey, value: formatDayTime(start, now) },
                  { label: secondKey, value: formatDayTime(secondValue, now) },
                ]}
              />
            </Box>
          </Box>
        </ScrollView>

        <Dock>
          {status === "preparing" && (
            <Button
              label={`Começar ${(protocol?.label as string) || "jejum"}`}
              onPress={startFast}
              block
            />
          )}
          {status === "active" && (
            <Button label="Encerrar jejum" variant="danger" onPress={stopFast} block />
          )}
          {status === "completed" && <Button label="Encerrado" disabled block />}
        </Dock>
      </Box>

      <ConfirmDialog
        visible={exitDialogVisible}
        title="Sair da aplicação"
        message="Deseja sair da aplicação? O jejum continua contando."
        cancelLabel="Não"
        confirmLabel="Sim"
        onCancel={() => setExitDialogVisible(false)}
        onConfirm={() => {
          setExitDialogVisible(false);
          BackHandler.exitApp();
        }}
      />
    </SafeAreaView>
  );
}
