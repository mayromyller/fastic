import { useRepositoryQuery } from "@/data/use-repository-query";
import { useRepository } from "@/infra/repositories/repository-context";

export function useSessionFindAll() {
  const { session } = useRepository();
  return useRepositoryQuery(session.subscribe, () => session.findAll());
}
