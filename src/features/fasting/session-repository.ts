import type { Session } from "./session";

export interface SessionRepository {
  findAll(): Session[];
  findById(id: string): Session | null;
  findActive(protocolId?: string): Session | null;
  save(session: Session): void;
  subscribe(onChange: () => void): () => void;
}
