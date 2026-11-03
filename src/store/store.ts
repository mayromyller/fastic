import { createStore } from "tinybase";
import { createExpoSqlitePersister } from "tinybase/persisters/persister-expo-sqlite";
import { openDatabaseSync } from "expo-sqlite";

export const store = createStore();

const db = openDatabaseSync("jejum.db");

export const persister = createExpoSqlitePersister(store, db, {
  mode: "tabular",
  tables: {
    load: { protocols: "protocols", sessions: "sessions" },
    save: { protocols: "protocols", sessions: "sessions" },
  },
});

import { seedProtocols } from "./seed";

export async function initStore() {
  await persister.load();
  seedProtocols(store);

  const sessions = store.getTable("sessions");
  Object.keys(sessions).forEach((id) => {
    if (id.startsWith("test-")) store.delRow("sessions", id);
  });

  await persister.startAutoSave();
}
