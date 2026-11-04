import { useRepositoryQuery } from "@/data/use-repository-query";
import { useRepository } from "@/infra/repositories/repository-context";

export function useProtocolFindAll() {
  const { protocol } = useRepository();
  return useRepositoryQuery(protocol.subscribe, () => protocol.findAll());
}
