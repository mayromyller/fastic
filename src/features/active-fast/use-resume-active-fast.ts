import { useCallback, useEffect, useRef } from "react";
import * as Notifications from "expo-notifications";
import { usePathname, useRootNavigationState, useRouter, type Href } from "expo-router";
import { activeFastPath } from "../../services/notificationService";
import { findActiveSession } from "../../store/sessions";
import { store } from "../../store/store";

// Leva o usuário ao jejum em andamento ao abrir o app (ícone ou notificação),
// em vez de começar na escolha de protocolo.
export function useResumeActiveFast(appReady: boolean) {
  const router = useRouter();
  const pathname = usePathname();
  const navigationReady = Boolean(useRootNavigationState()?.key);
  const ready = appReady && navigationReady;

  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;
  const resumedRef = useRef(false);

  // O deep link da notificação fixa pode já ter aberto a tela: não empilha outra.
  const openActiveFast = useCallback(
    (path: string) => {
      if (pathnameRef.current === "/jejum-ativo") return;
      router.push(path as Href);
    },
    [router],
  );

  useEffect(() => {
    if (!ready || resumedRef.current) return;
    resumedRef.current = true;
    const active = findActiveSession(store);
    if (active) openActiveFast(activeFastPath(active.protocolId));
  }, [ready, openActiveFast]);

  // Toque na notificação "Meta atingida" (expo-notifications), com o app fechado ou aberto.
  useEffect(() => {
    if (!ready) return;

    const handle = (response: Notifications.NotificationResponse) => {
      const url = response.notification.request.content.data?.url;
      if (typeof url !== "string") return;
      Notifications.clearLastNotificationResponse();
      openActiveFast(url);
    };

    const last = Notifications.getLastNotificationResponse();
    if (last) handle(last);

    const subscription = Notifications.addNotificationResponseReceivedListener(handle);
    return () => subscription.remove();
  }, [ready, openActiveFast]);
}
