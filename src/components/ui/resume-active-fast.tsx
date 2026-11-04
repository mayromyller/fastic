import { useFinishAtGoal } from "@/features/fasting/use-finish-at-goal";
import { useResumeActiveFast } from "@/features/fasting/use-resume-active-fast";
import { useReminderSync } from "@/features/settings/use-reminder-sync";

export function ResumeActiveFast() {
  useResumeActiveFast();
  useFinishAtGoal();
  useReminderSync();
  return null;
}
