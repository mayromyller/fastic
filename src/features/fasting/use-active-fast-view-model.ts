import { useCallback, useEffect, useState } from "react";
import { BackHandler } from "react-native";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useSettingsGet } from "@/features/settings/use-settings-get";
import type { ColorKey } from "@/theme/theme";
import { formatDayTime, formatDurationShort, pad } from "@/utils/format";
import { bannerContent } from "./fasting-banner";
import { finishedMessage } from "./fast-message";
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
  const { protocolId, sessionId } = useLocalSearchParams<{
    protocolId: string;
    sessionId?: string;
  }>();
  const router = useRouter();
  const navigation = useNavigation();
  const { showFastingTips } = useSettingsGet();
  const {
    label,
    status,
    progress,
    elapsedMs,
    remainingMs,
    targetMs,
    startedAt,
    endedAt,
    now,
    openedMs,
    startFast,
    stopFast,
  } = useActiveFast(protocolId, sessionId);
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
        : finishedMessage(elapsedMs, targetMs);

  const start = startedAt ?? now;
  const firstKey = status === "preparing" ? "Se começar agora" : "Começou";
  const secondKey = status === "completed" ? "Encerrou" : "Meta";
  const secondValue = status === "completed" ? (endedAt ?? now) : start + targetMs;
  const details: [{ label: string; value: string }, { label: string; value: string }] = [
    { label: firstKey, value: formatDayTime(start, now) },
    { label: secondKey, value: formatDayTime(secondValue, now) },
  ];

  return {
    title: label,
    status,
    progress,
    targetHours,
    stateLabel: stateLabel[status],
    stateColor: stateColor[status],
    clock: { hm, seconds },
    caption,
    message,
    details,
    startLabel: `Começar ${label || "jejum"}`,
    banner:
      status === "active"
        ? bannerContent({ enabled: showFastingTips, openedMs, elapsedMs, targetMs })
        : null,
    goBack,
    openHistory: () => router.push("/history"),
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
