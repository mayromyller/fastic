import type { ProtocolRow } from "./schema";
import type { Store } from "tinybase";

export const defaultProtocols: Record<string, ProtocolRow> = {
  "protocol-1": {
    label: "13:11",
    levelLabel: "INICIANTE",
    level: "iniciante",
    fastHours: 13,
    eatHours: 11,
    iconName: "Sun",
    accent: "indigo",
  },
  "protocol-2": {
    label: "16:8",
    levelLabel: "INTERMEDIÁRIO",
    level: "intermediario",
    fastHours: 16,
    eatHours: 8,
    iconName: "Clock",
    accent: "indigo",
  },
  "protocol-3": {
    label: "18:6",
    levelLabel: "AVANÇADO",
    level: "avancado",
    fastHours: 18,
    eatHours: 6,
    iconName: "Flame",
    accent: "orange",
  },
  "protocol-4": {
    label: "20:4",
    levelLabel: "GUERREIRO",
    level: "guerreiro",
    fastHours: 20,
    eatHours: 4,
    iconName: "Zap",
    accent: "orange",
  },
  "protocol-5": {
    label: "36h",
    levelLabel: "MONGE",
    level: "monge",
    fastHours: 36,
    eatHours: null,
    iconName: "Brain",
    accent: "teal",
  },
  "protocol-6": {
    label: "Personalizado",
    levelLabel: "CRIE O SEU",
    level: "personalizado",
    fastHours: 0,
    eatHours: null,
    iconName: "SlidersHorizontal",
    accent: "muted",
  },
};

export function seedProtocols(store: Store) {
  const existing = store.getTable("protocols");
  if (Object.keys(existing).length === 0) {
    Object.entries(defaultProtocols).forEach(([id, protocol]) => {
      store.setRow("protocols", id, { ...protocol });
    });
  }
}
