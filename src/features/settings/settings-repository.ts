import type { Settings } from "./settings";

export interface SettingsRepository {
  get(): Settings;
  save(settings: Settings): void;
  subscribe(onChange: () => void): () => void;
}
