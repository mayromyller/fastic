import { formatDurationShort } from "@/utils/format";

export function finishedMessage(elapsedMs: number, targetMs: number) {
  if (elapsedMs >= targetMs) {
    const targetHours = targetMs / 3_600_000;
    return `Parabéns: você completou ${targetHours} h de jejum. Sua janela de alimentação está aberta.`;
  }
  const percent = Math.floor((elapsedMs / targetMs) * 100);
  return `Parabéns: você ficou ${formatDurationShort(elapsedMs)} em jejum, ${percent}% da meta.`;
}
