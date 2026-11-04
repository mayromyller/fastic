import { createStore } from "tinybase";
import { createExpoSqlitePersister } from "tinybase/persisters/persister-expo-sqlite";
import { openDatabaseSync } from "expo-sqlite";
import { bootStore, createLoadErrorTracker, persisterTables } from "./init-store";

export const store = createStore();

const db = openDatabaseSync("jejum.db");
const loadErrors = createLoadErrorTracker();

export const persister = createExpoSqlitePersister(
  store,
  db,
  {
    mode: "tabular",
    tables: { load: persisterTables, save: persisterTables },
  },
  undefined,
  loadErrors.onIgnoredError,
);

export function initStore() {
  return bootStore(store, persister, loadErrors);
}
