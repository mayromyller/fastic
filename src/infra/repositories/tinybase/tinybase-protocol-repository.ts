import type { Row, Store } from "tinybase";
import type { Protocol } from "@/features/protocols/protocol";
import type { ProtocolRepository } from "@/features/protocols/protocol-repository";

const TABLE = "protocols";

const toProtocol = (id: string, row: Row): Protocol => ({ id, ...(row as Omit<Protocol, "id">) });

export function createTinybaseProtocolRepository(store: Store): ProtocolRepository {
  return {
    findAll: () => Object.entries(store.getTable(TABLE)).map(([id, row]) => toProtocol(id, row)),
    findById: (id) => (store.hasRow(TABLE, id) ? toProtocol(id, store.getRow(TABLE, id)) : null),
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
