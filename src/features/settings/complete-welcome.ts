import type { SettingsRepository } from "./settings-repository";
import { normalizeUserName } from "./user-name";

interface CompleteWelcomeInput {
  settings: SettingsRepository;
  rawName: string;
  requestPermission: () => Promise<unknown>;
}

export async function completeWelcome({
  settings,
  rawName,
  requestPermission,
}: CompleteWelcomeInput): Promise<boolean> {
  const userName = normalizeUserName(rawName);
  if (!userName) return false;

  settings.save({ ...settings.get(), userName });
  await requestPermission().catch(() => undefined);
  return true;
}
