import { createContext, useContext } from "react";
import type { Repositories } from "@/features/repositories";

export const RepositoryContext = createContext<Repositories | null>(null);

export function useRepository(): Repositories {
  const repositories = useContext(RepositoryContext);
  if (!repositories) throw new Error("useRepository precisa estar dentro de <RepositoryProvider>.");
  return repositories;
}
