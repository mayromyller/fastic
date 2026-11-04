import { useCallback, useEffect, useRef } from "react";
import * as Notifications from "expo-notifications";
import { usePathname, useRootNavigationState, useRouter, type Href } from "expo-router";

// Toque nas notificações do jejum: abrir pelo ícone fica no Início.
export function useResumeActiveFast() {
  const router = useRouter();
  const pathname = usePathname();
  const ready = Boolean(useRootNavigationState()?.key);

  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  // O deep link da notificação fixa pode já ter aberto a tela: não empilha outra.
  const openActiveFast = useCallback(
    (path: string) => {
      if (pathnameRef.current === "/active-fast") return;
      router.push(path as Href);
    },
    [router],
  );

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
