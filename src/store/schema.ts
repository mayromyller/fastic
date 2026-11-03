export type ProtocolAccent = "indigo" | "orange" | "teal" | "muted";
export type ProtocolLevel =
  | "iniciante"
  | "intermediario"
  | "avancado"
  | "guerreiro"
  | "monge"
  | "personalizado";

export interface ProtocolRow {
  label: string;
  levelLabel: string;
  level: ProtocolLevel;
  fastHours: number;
  eatHours: number | null;
  iconName: string;
  accent: ProtocolAccent;
}

export type SessionStatus = "active" | "completed" | "interrupted";

export interface SessionRow {
  protocolId: string;
  startedAt: number;
  endedAt: number | null;
  targetDurationMs: number;
  actualDurationMs: number | null;
  status: SessionStatus;
}
