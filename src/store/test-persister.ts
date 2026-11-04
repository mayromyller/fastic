import type { Database } from "bun:sqlite";
import type { Store } from "tinybase";
import { createSqliteBunPersister } from "tinybase/persisters/persister-sqlite-bun";
import { persisterTables } from "./init-store";

export function createTestPersister(
  store: Store,
  db: Database,
  onIgnoredError?: (error: unknown) => void,
) {
  return createSqliteBunPersister(
    store,
    db,
    { mode: "tabular", tables: { load: persisterTables, save: persisterTables } },
    undefined,
    onIgnoredError,
  );
}
