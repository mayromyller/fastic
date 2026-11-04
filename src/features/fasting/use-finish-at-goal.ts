import { useEffect } from "react";
import { AppState } from "react-native";
import { useRepository } from "@/infra/repositories/repository-context";
import { finishFastingNotification } from "@/services/notificationService";
import { finishAtGoal } from "./fast-cycle";
import { useSessionFindAll } from "./use-session-find-all";

export function useFinishAtGoal() {
  const { session: sessionRepository } = useRepository();
  const sessions = useSessionFindAll();
  const active = sessions.find((session) => session.status === "active") ?? null;
  const activeId = active?.id ?? null;
  const goalAt = active ? active.startedAt + active.targetDurationMs : null;

  useEffect(() => {
    if (activeId === null || goalAt === null) return;

    const finish = () => {
      if (finishAtGoal(sessionRepository, activeId, Date.now())) finishFastingNotification();
    };

    finish();
    const timer = setTimeout(finish, Math.max(goalAt - Date.now(), 0));
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") finish();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [activeId, goalAt, sessionRepository]);
}
