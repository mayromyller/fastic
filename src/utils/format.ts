// Formatos de texto do Fastic (pt-BR): durações com unidade, percentual nunca acima de 100%.

const MONTHS_SHORT = [
  "jan.",
  "fev.",
  "mar.",
  "abr.",
  "mai.",
  "jun.",
  "jul.",
  "ago.",
  "set.",
  "out.",
  "nov.",
  "dez.",
];
export const MONTHS_LONG = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];
const WEEKDAYS = ["dom.", "seg.", "ter.", "qua.", "qui.", "sex.", "sáb."];

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

export const pad = (n: number) => String(Math.floor(n)).padStart(2, "0");

export const sentenceCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

const startOfDay = (ts: number) => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

const daysBetween = (from: number, to: number) =>
  Math.round((startOfDay(to) - startOfDay(from)) / DAY_MS);

/** "16 h 12 min" */
export function formatDuration(ms: number): string {
  const totalMinutes = Math.floor(ms / 60_000);
  return `${Math.floor(totalMinutes / 60)} h ${pad(totalMinutes % 60)} min`;
}

/** "3 h 12 min", "3 h", "42 min" */
export function formatDurationShort(ms: number): string {
  const totalMinutes = Math.floor(ms / 60_000);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** "12:30" */
export function formatClock(ts: number): string {
  const d = new Date(ts);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** "3 de out." */
export function formatDayMonth(ts: number): string {
  const d = new Date(ts);
  return `${d.getDate()} de ${MONTHS_SHORT[d.getMonth()]}`;
}

/** "10 a 18 de set.", "23 de jan. a 18 de out." */
export function formatDayRange(startTs: number, endTs: number): string {
  const start = new Date(startTs);
  const end = new Date(endTs);
  const sameMonth =
    start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth();
  return `${sameMonth ? start.getDate() : formatDayMonth(startTs)} a ${formatDayMonth(endTs)}`;
}

/** "hoje", "ontem", "3 de out." */
export function formatRelativeDay(ts: number, now = Date.now()): string {
  const diff = daysBetween(ts, now);
  if (diff === 0) return "hoje";
  if (diff === 1) return "ontem";
  return formatDayMonth(ts);
}

/** "20:30", "Ontem, 20:30", "Amanhã, 12:42", "sex., 21:00" */
export function formatDayTime(ts: number, now = Date.now()): string {
  const diff = daysBetween(now, ts);
  const clock = formatClock(ts);
  if (diff === 0) return clock;
  if (diff === 1) return `Amanhã, ${clock}`;
  if (diff === -1) return `Ontem, ${clock}`;
  return `${WEEKDAYS[new Date(ts).getDay()]}, ${clock}`;
}

/** Bloco de data da lista: { day: "14", caption: "hoje" | "ontem" | "out." } */
export function formatDayBadge(ts: number, now = Date.now()): { day: string; caption: string } {
  const diff = daysBetween(ts, now);
  const d = new Date(ts);
  const caption = diff === 0 ? "hoje" : diff === 1 ? "ontem" : MONTHS_SHORT[d.getMonth()];
  return { day: String(d.getDate()), caption };
}
