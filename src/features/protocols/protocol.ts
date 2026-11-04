export type ProtocolAccent = "indigo" | "orange" | "teal" | "muted";
export type ProtocolLevel =
  | "iniciante"
  | "intermediario"
  | "avancado"
  | "guerreiro"
  | "monge"
  | "personalizado";

export interface Protocol {
  id: string;
  label: string;
  levelLabel: string;
  level: ProtocolLevel;
  fastHours: number;
  eatHours: number | null;
  iconName: string;
  accent: ProtocolAccent;
}
