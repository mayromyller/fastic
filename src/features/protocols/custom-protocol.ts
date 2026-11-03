import type { ProtocolRow } from "@/store/schema";
import { store } from "@/store/store";

export const CUSTOM_PROTOCOL_ID = "protocol-6";

// Valores do seletor quando o personalizado ainda não foi configurado (o seed grava 0 h).
export const DEFAULT_CUSTOM_FAST_HOURS = 16;
export const DEFAULT_CUSTOM_EAT_HOURS = 8;

export function saveCustomProtocol(fastHours: number, eatHours: number) {
  const protocol: ProtocolRow = {
    label: `${fastHours}:${eatHours}`,
    levelLabel: "CRIE O SEU",
    level: "personalizado",
    fastHours,
    eatHours,
    iconName: "SlidersHorizontal",
    accent: "muted",
  };
  store.setRow("protocols", CUSTOM_PROTOCOL_ID, { ...protocol });
}
