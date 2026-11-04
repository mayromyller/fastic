import { useMemo, type ReactNode } from "react";
import type { Store } from "tinybase";
import type { Repositories } from "@/features/repositories";
import { RepositoryContext } from "./repository-context";
import { createTinybaseProtocolRepository } from "@/infra/repositories/tinybase/tinybase-protocol-repository";
import { createTinybaseSessionRepository } from "@/infra/repositories/tinybase/tinybase-session-repository";
import { createTinybaseSettingsRepository } from "@/infra/repositories/tinybase/tinybase-settings-repository";

export function RepositoryProvider({ store, children }: { store: Store; children: ReactNode }) {
  const repositories = useMemo<Repositories>(
    () => ({
      protocol: createTinybaseProtocolRepository(store),
      session: createTinybaseSessionRepository(store),
      settings: createTinybaseSettingsRepository(store),
    }),
    [store],
  );
  return <RepositoryContext.Provider value={repositories}>{children}</RepositoryContext.Provider>;
}
