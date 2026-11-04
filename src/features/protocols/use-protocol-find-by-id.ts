import { useRepositoryQuery } from "@/data/use-repository-query";
import { useRepository } from "@/infra/repositories/repository-context";

export function useProtocolFindById(id: string) {
  const { protocol } = useRepository();
  return useRepositoryQuery(protocol.subscribe, () => protocol.findById(id), [id]);
}
