import { useState } from "react";
import { useRouter } from "expo-router";
import { useSettingsGet } from "@/features/settings/use-settings-get";
import { useRepository } from "@/infra/repositories/repository-context";
import {
  buildCustomProtocol,
  CUSTOM_PROTOCOL_ID,
  DEFAULT_CUSTOM_EAT_HOURS,
  DEFAULT_CUSTOM_FAST_HOURS,
} from "./custom-protocol";
import { useProtocolFindAll } from "./use-protocol-find-all";

export function useProtocolSelectionViewModel() {
  const router = useRouter();
  const { protocol: protocolRepository } = useRepository();
  const protocols = useProtocolFindAll();
  const { defaultProtocolId } = useSettingsGet();
  const [selectedId, setSelectedId] = useState(defaultProtocolId);
  const [customSheetVisible, setCustomSheetVisible] = useState(false);

  const custom = protocols.find((protocol) => protocol.id === CUSTOM_PROTOCOL_ID);

  const items = protocols.map((protocol) => ({
    id: protocol.id,
    label: protocol.label,
    levelLabel: protocol.levelLabel,
    iconName: protocol.iconName,
    accent: protocol.accent,
    isCustom: protocol.id === CUSTOM_PROTOCOL_ID,
    isSelected: selectedId === protocol.id,
  }));

  // O personalizado abre o seletor de horas; os demais só ficam selecionados.
  const pressProtocol = (id: string) => {
    if (id === CUSTOM_PROTOCOL_ID) {
      setCustomSheetVisible(true);
    } else {
      setSelectedId(id);
    }
  };

  const saveCustom = (fastHours: number, eatHours: number) => {
    protocolRepository.save(buildCustomProtocol(fastHours, eatHours));
    setCustomSheetVisible(false);
    setSelectedId(CUSTOM_PROTOCOL_ID);
  };

  return {
    items,
    selectLabel: `Selecionar ${protocols.find((protocol) => protocol.id === selectedId)?.label ?? ""}`,
    pressProtocol,
    startFast: () => router.push({ pathname: "/jejum-ativo", params: { protocolId: selectedId } }),
    openHistory: () => router.push("/historico"),
    customSheet: {
      visible: customSheetVisible,
      initialFastHours: custom?.fastHours || DEFAULT_CUSTOM_FAST_HOURS,
      initialEatHours: custom?.eatHours || DEFAULT_CUSTOM_EAT_HOURS,
      close: () => setCustomSheetVisible(false),
      save: saveCustom,
    },
  };
}
