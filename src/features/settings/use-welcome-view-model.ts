import { useState } from "react";
import { useRouter } from "expo-router";
import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRepository } from "@/infra/repositories/repository-context";
import { requestNotificationPermission } from "@/services/notificationService";
import { completeWelcome } from "./complete-welcome";
import { useKeyboardHeight } from "./use-keyboard-height";
import { normalizeUserName, USER_NAME_MAX_LENGTH } from "./user-name";
import { welcomeHeroHeight } from "./welcome-hero-height";

export function useWelcomeViewModel() {
  const router = useRouter();
  const { settings } = useRepository();
  const [name, setName] = useState("");
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const keyboardHeight = useKeyboardHeight();

  const canContinue = normalizeUserName(name).length > 0;

  const submit = () => {
    if (!canContinue) return;
    completeWelcome({
      settings,
      rawName: name,
      requestPermission: requestNotificationPermission,
    });
    router.replace("/");
  };

  return {
    name,
    setName,
    canContinue,
    maxLength: USER_NAME_MAX_LENGTH,
    submit,
    insets,
    keyboardOpen: keyboardHeight > 0,
    heroHeight: welcomeHeroHeight({
      windowHeight,
      verticalInsets: insets.top + insets.bottom,
      keyboardHeight,
    }),
  };
}
