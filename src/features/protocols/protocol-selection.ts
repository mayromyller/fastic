import type { Session } from "@/features/fasting/session";
import { buildCustomProtocol, CUSTOM_PROTOCOL_ID } from "./custom-protocol";
import type { Protocol } from "./protocol";
import type { ProtocolRepository } from "./protocol-repository";

function labelOf(protocols: Protocol[], id: string) {
  return protocols.find((protocol) => protocol.id === id)?.label ?? "";
}

export function protocolSelection(
  protocols: Protocol[],
  defaultProtocolId: string,
  pickedId: string | null,
) {
  const selectedId = pickedId ?? defaultProtocolId;

  return {
    selectedId,
    hint: `Seu padrão é ${labelOf(protocols, defaultProtocolId)}. Toque em outro para trocar só hoje.`,
    selectLabel: `Selecionar ${labelOf(protocols, selectedId)}`,
    items: protocols.map((protocol) => ({
      id: protocol.id,
      label: protocol.label,
      levelLabel: protocol.levelLabel,
      iconName: protocol.iconName,
      accent: protocol.accent,
      isCustom: protocol.id === CUSTOM_PROTOCOL_ID,
      isSelected: protocol.id === selectedId,
    })),
  };
}

export function saveCustomProtocol(
  repository: ProtocolRepository,
  fastHours: number,
  eatHours: number,
) {
  repository.save(buildCustomProtocol(fastHours, eatHours));
  return CUSTOM_PROTOCOL_ID;
}

export function protocolGuard(active: Session | null) {
  if (!active) return null;
  return { pathname: "/active-fast", params: { protocolId: active.protocolId } } as const;
}
