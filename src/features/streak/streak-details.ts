import type { Session } from "@/features/fasting/session";
import { homeCta } from "@/features/home/home-summary";
import { formatDayMonth, formatDayRange, formatDurationShort } from "@/utils/format";
import { nextTick } from "./next-tick";
import { dayToTime } from "./session-days";
import { dayUnit, type StreakRun, type StreakSummary } from "./streak";

const MILESTONES = [
  { days: 3, name: "Faísca" },
  { days: 7, name: "Semana cheia" },
  { days: 14, name: "Ritmo" },
  { days: 30, name: "Hábito" },
  { days: 60, name: "Constância" },
  { days: 100, name: "Centena" },
];

const MIN_LISTED_RUN = 2;

export const STREAK_RULES = [
  "Cada dia com um jejum completo soma 1 dia à sequência.",
  "Se um dia passar sem jejum completo, a contagem volta a zero.",
  "Marcos em 3, 7, 14, 30, 60 e 100 dias.",
];

const remaining = (count: number) =>
  `${count === 1 ? "falta" : "faltam"} ${count} ${dayUnit(count)}`;

const runRange = (run: StreakRun) => formatDayRange(dayToTime(run.start), dayToTime(run.end));

function longestRun(runs: StreakRun[]) {
  return runs.reduce<StreakRun | null>(
    (best, run) => (!best || run.length >= best.length ? run : best),
    null,
  );
}

export function streakMessage(summary: StreakSummary, runs: StreakRun[], now: number) {
  const { current, best, doneToday, hasRuns } = summary;

  if (doneToday) {
    return {
      title: "Jejum de hoje feito.",
      body: `Complete um jejum amanhã para chegar a ${current + 1} dias.`,
    };
  }
  if (current > 0) {
    const left = formatDurationShort(nextTick(now, null) - now);
    return {
      title: "Falta o jejum de hoje.",
      body: `Você tem ${left} até o fim do dia para chegar a ${current + 1} dias.`,
    };
  }
  const last = runs.at(-1);
  if (hasRuns && last) {
    const ended = formatDayMonth(dayToTime(last.end));
    return {
      title: `Sua sequência de ${last.length} ${dayUnit(last.length)} terminou em ${ended}`,
      body: `Um jejum completo hoje começa outra. Seu recorde é de ${best} ${dayUnit(best)}.`,
    };
  }
  return {
    title: "Sua sequência começa no primeiro jejum completo.",
    body: "Um jejum completo hoje já conta como 1 dia. Para um começo mais leve, tente o 13:11.",
  };
}

export function bestStreak(summary: StreakSummary, runs: StreakRun[]) {
  const run = longestRun(runs);
  if (!run) return null;

  const { current, best } = summary;
  let message = `Faltam ${best - current + 1} dias para passar seu recorde.`;
  if (current === 0) message = "Comece hoje para buscar este número de novo.";
  else if (current >= best)
    message = "Você está no seu recorde. Cada dia a mais é um recorde novo.";

  return {
    value: String(best),
    unit: dayUnit(best),
    range: runRange(run),
    message,
    filled: Math.min(current, best),
    total: best,
  };
}

export function milestoneList(runs: StreakRun[], current: number) {
  const achievedAt = (days: number) => {
    const run = runs.find((candidate) => candidate.length >= days);
    return run ? run.start + days - 1 : null;
  };
  const next = MILESTONES.find((milestone) => achievedAt(milestone.days) === null);
  const doneCount = MILESTONES.filter((milestone) => achievedAt(milestone.days) !== null).length;
  const summary = `${doneCount} de ${MILESTONES.length} conquistados`;

  return {
    header: next
      ? `${summary} · próximo: ${next.name.toLowerCase()}, ${remaining(next.days - current)}`
      : summary,
    filled: next ? current : 1,
    total: next ? next.days : 1,
    items: MILESTONES.map((milestone) => {
      const day = achievedAt(milestone.days);
      const base = { days: milestone.days, name: milestone.name };
      if (day !== null) {
        return {
          ...base,
          state: "done" as const,
          caption: `Conquistado em ${formatDayMonth(dayToTime(day))}`,
        };
      }
      if (milestone === next) {
        const count = milestone.days - current;
        return { ...base, state: "next" as const, caption: `Próximo · ${remaining(count)}` };
      }
      return { ...base, state: "locked" as const, caption: "Bloqueado" };
    }),
  };
}

export function streakHistory(runs: StreakRun[], current: number) {
  const record = longestRun(runs);
  const latest = runs.at(-1);

  return runs
    .filter((run) => run.length >= MIN_LISTED_RUN)
    .reverse()
    .map((run) => {
      const isCurrent = current > 0 && run === latest;
      const isRecord = run === record;
      return {
        key: String(run.start),
        title: `${run.length} ${dayUnit(run.length)}`,
        range: runRange(run),
        tag: [isCurrent ? "Atual" : null, isRecord ? (isCurrent ? "recorde" : "Recorde") : null]
          .filter(Boolean)
          .join(" · "),
        ratio: run.length / (record as StreakRun).length,
        isRecord,
      };
    });
}

export function streakFlame(current: number) {
  return current > 0 ? ("active" as const) : ("idle" as const);
}

export function streakCta(doneToday: boolean, active: Session | null) {
  return doneToday ? null : homeCta(active);
}
