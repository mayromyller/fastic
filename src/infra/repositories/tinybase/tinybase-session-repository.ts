import type { Row, Store } from "tinybase";
import type { Session } from "@/features/fasting/session";
import type { SessionRepository } from "@/features/fasting/session-repository";

const TABLE = "sessions";

const toSession = (id: string, row: Row): Session => ({ id, ...(row as Omit<Session, "id">) });

export function createTinybaseSessionRepository(store: Store): SessionRepository {
  const findAll = () =>
    Object.entries(store.getTable(TABLE)).map(([id, row]) => toSession(id, row));

  return {
    findAll,
    findById: (id) => (store.hasRow(TABLE, id) ? toSession(id, store.getRow(TABLE, id)) : null),
    findActive: (protocolId) =>
      findAll().find(
        (session) =>
          session.status === "active" &&
          (protocolId === undefined || session.protocolId === protocolId),
      ) ?? null,
    save: ({ id, ...row }) => {
      store.setRow(TABLE, id, row);
    },
    subscribe: (onChange) => {
      const listenerId = store.addTableListener(TABLE, () => onChange());
      return () => {
        store.delListener(listenerId);
      };
    },
  };
}
