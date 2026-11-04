import { useState } from "react";
import { useRouter } from "expo-router";
import { useSessionFindAll } from "@/features/fasting/use-session-find-all";
import { useSettingsGet } from "@/features/settings/use-settings-get";
import { useRepository } from "@/infra/repositories/repository-context";
import {
  CUSTOM_PROTOCOL_ID,
  DEFAULT_CUSTOM_EAT_HOURS,
  DEFAULT_CUSTOM_FAST_HOURS,
} from "./custom-protocol";
import { protocolGuard, protocolSelection, saveCustomProtocol } from "./protocol-selection";
import { useProtocolFindAll } from "./use-protocol-find-all";

export function useProtocolSelectionViewModel() {
  const router = useRouter();
  const { protocol: protocolRepository } = useRepository();
  const protocols = useProtocolFindAll();
  const sessions = useSessionFindAll();
  const { defaultProtocolId } = useSettingsGet();
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [customSheetVisible, setCustomSheetVisible] = useState(false);

  const selection = protocolSelection(protocols, defaultProtocolId, pickedId);
  const active = sessions.find((session) => session.status === "active") ?? null;
  const custom = protocols.find((protocol) => protocol.id === CUSTOM_PROTOCOL_ID);

  // O personalizado abre o seletor de horas; os demais só ficam selecionados.
  const pressProtocol = (id: string) => {
    if (id === CUSTOM_PROTOCOL_ID) {
      setCustomSheetVisible(true);
    } else {
      setPickedId(id);
    }
  };

  const saveCustom = (fastHours: number, eatHours: number) => {
    setPickedId(saveCustomProtocol(protocolRepository, fastHours, eatHours));
    setCustomSheetVisible(false);
  };

  return {
    activeFastRoute: protocolGuard(active),
    hint: selection.hint,
    items: selection.items,
    selectLabel: selection.selectLabel,
    pressProtocol,
    goBack: () => router.back(),
    openPreparation: () =>
      router.push({ pathname: "/active-fast", params: { protocolId: selection.selectedId } }),
    customSheet: {
      visible: customSheetVisible,
      initialFastHours: custom?.fastHours || DEFAULT_CUSTOM_FAST_HOURS,
      initialEatHours: custom?.eatHours || DEFAULT_CUSTOM_EAT_HOURS,
      close: () => setCustomSheetVisible(false),
      save: saveCustom,
    },
  };
}
