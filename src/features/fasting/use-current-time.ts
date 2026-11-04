import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { nextTick } from "@/features/streak/next-tick";

const MINUTE_MS = 60_000;

interface UseCurrentTimeOptions {
  goalAt: number | null;
  everyMinute: boolean;
}

export function useCurrentTime({ goalAt, everyMinute }: UseCurrentTimeOptions) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const tick = nextTick(now, goalAt);
    const nextMinute = now - (now % MINUTE_MS) + MINUTE_MS;
    const at = everyMinute ? Math.min(tick, nextMinute) : tick;
    const timer = setTimeout(() => setNow(Date.now()), at - now);
    return () => clearTimeout(timer);
  }, [now, goalAt, everyMinute]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") setNow(Date.now());
    });
    return () => subscription.remove();
  }, []);

  return now;
}
