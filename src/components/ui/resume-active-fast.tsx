import { useFinishAtGoal } from "@/features/fasting/use-finish-at-goal";
import { useResumeActiveFast } from "@/features/fasting/use-resume-active-fast";

export function ResumeActiveFast() {
  useResumeActiveFast();
  useFinishAtGoal();
  return null;
}
