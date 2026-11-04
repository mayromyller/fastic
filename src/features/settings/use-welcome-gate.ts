import { useSettingsGet } from "./use-settings-get";
import { welcomeRedirect } from "./welcome-gate";

export function useWelcomeGate() {
  const { userName } = useSettingsGet();
  return welcomeRedirect(userName);
}
