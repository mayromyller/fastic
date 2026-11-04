export type SessionStatus = "active" | "completed" | "interrupted";

export interface Session {
  id: string;
  protocolId: string;
  protocolLabel: string;
  startedAt: number;
  endedAt: number | null;
  targetDurationMs: number;
  actualDurationMs: number | null;
  status: SessionStatus;
}
