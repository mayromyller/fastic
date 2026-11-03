import { useCallback, useEffect, useState } from "react";
import { BackHandler } from "react-native";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import type { ColorKey } from "@/theme/theme";
import { formatDayTime, formatDurationShort, pad } from "@/utils/format";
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

export function useActiveFastViewModel() {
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

  const caption =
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
  const details: [{ label: string; value: string }, { label: string; value: string }] = [
    { label: firstKey, value: formatDayTime(start, now) },
    { label: secondKey, value: formatDayTime(secondValue, now) },
  ];

  return {
    title: (protocol?.label as string) || "",
    status,
    progress,
    targetHours,
    stateLabel: stateLabel[status],
    stateColor: stateColor[status],
    clock: { hm, seconds },
    caption,
    message,
    details,
    startLabel: `Começar ${(protocol?.label as string) || "jejum"}`,
    goBack,
    openHistory: () => router.push("/historico"),
    startFast,
    stopFast,
    exitDialog: {
      visible: exitDialogVisible,
      cancel: () => setExitDialogVisible(false),
      confirm: () => {
        setExitDialogVisible(false);
        BackHandler.exitApp();
      },
    },
  };
}
