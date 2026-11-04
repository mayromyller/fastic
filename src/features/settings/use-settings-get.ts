import { useRepositoryQuery } from "@/data/use-repository-query";
import { useRepository } from "@/infra/repositories/repository-context";

export function useSettingsGet() {
  const { settings } = useRepository();
  return useRepositoryQuery(settings.subscribe, () => settings.get());
}
