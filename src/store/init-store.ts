import type { Store } from "tinybase";
import { seedProtocols } from "./seed";

export const persisterTables = {
  protocols: "protocols",
  sessions: "sessions",
  settings: "settings",
};

export interface LoadErrorTracker {
  onIgnoredError: (error: unknown) => void;
  take: () => unknown[];
}

interface StorePersister {
  load: () => Promise<unknown>;
  startAutoSave: () => Promise<unknown>;
}

export function createLoadErrorTracker(): LoadErrorTracker {
  let errors: unknown[] = [];
  return {
    onIgnoredError: (error) => {
      errors.push(error);
    },
    take: () => {
      const taken = errors;
      errors = [];
      return taken;
    },
  };
}

export async function bootStore(
  store: Store,
  persister: StorePersister,
  loadErrors: LoadErrorTracker,
) {
  await persister.load();

  const [loadError] = loadErrors.take();
  if (loadError !== undefined) throw loadError;

  seedProtocols(store);

  const sessions = store.getTable("sessions");
  Object.keys(sessions).forEach((id) => {
    if (id.startsWith("test-")) store.delRow("sessions", id);
  });

  await persister.startAutoSave();
}
