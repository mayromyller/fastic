import { useState } from "react";
import { useRouter } from "expo-router";
import { useTable } from "tinybase/ui-react";
import type { ProtocolRow } from "@/store/schema";
import {
  CUSTOM_PROTOCOL_ID,
  DEFAULT_CUSTOM_EAT_HOURS,
  DEFAULT_CUSTOM_FAST_HOURS,
  saveCustomProtocol,
} from "./custom-protocol";

export function useProtocolSelectionViewModel() {
  const router = useRouter();
  const protocols = useTable("protocols");
  const [selectedId, setSelectedId] = useState<string>("protocol-2");
  const [customSheetVisible, setCustomSheetVisible] = useState(false);

  const custom = protocols[CUSTOM_PROTOCOL_ID] as Partial<ProtocolRow> | undefined;

  const items = Object.keys(protocols).map((id) => {
    const protocol = protocols[id] as unknown as ProtocolRow;
    return {
      id,
      label: protocol.label,
      levelLabel: protocol.levelLabel,
      iconName: protocol.iconName,
      accent: protocol.accent,
      isCustom: id === CUSTOM_PROTOCOL_ID,
      isSelected: selectedId === id,
    };
  });

  // O personalizado abre o seletor de horas; os demais só ficam selecionados.
  const pressProtocol = (id: string) => {
    if (id === CUSTOM_PROTOCOL_ID) {
      setCustomSheetVisible(true);
    } else {
      setSelectedId(id);
    }
  };

  const saveCustom = (fastHours: number, eatHours: number) => {
    saveCustomProtocol(fastHours, eatHours);
    setCustomSheetVisible(false);
    setSelectedId(CUSTOM_PROTOCOL_ID);
  };

  return {
    items,
    selectLabel: `Selecionar ${(protocols[selectedId]?.label as string) ?? ""}`,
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
