import type { Store } from "tinybase";
import type { SessionRow } from "@/store/schema";

// Sessão em andamento (no máximo uma por vez), opcionalmente de um protocolo específico.
export function findActiveSession(
  store: Store,
  protocolId?: string,
): (SessionRow & { id: string }) | null {
  const sessions = store.getTable("sessions");
  const id = Object.keys(sessions).find((key) => {
    const s = sessions[key] as unknown as SessionRow;
    return s.status === "active" && (protocolId === undefined || s.protocolId === protocolId);
  });
  return id ? { id, ...(sessions[id] as unknown as SessionRow) } : null;
}
