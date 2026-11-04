import { useCallback, useEffect, useRef } from "react";
import * as Notifications from "expo-notifications";
import { usePathname, useRootNavigationState, useRouter, type Href } from "expo-router";
import { useRepository } from "@/infra/repositories/repository-context";
import { activeFastPath } from "@/services/notificationService";

// Leva o usuário ao jejum em andamento ao abrir o app (ícone ou notificação),
// em vez de começar na escolha de protocolo.
export function useResumeActiveFast() {
  const router = useRouter();
  const { session } = useRepository();
  const pathname = usePathname();
  const ready = Boolean(useRootNavigationState()?.key);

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
    const active = session.findActive();
    if (active) openActiveFast(activeFastPath(active.protocolId));
  }, [ready, openActiveFast, session]);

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
