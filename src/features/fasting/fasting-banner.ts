const HOUR_MS = 3_600_000;

export const ENTRANCE_MS = 4_000;
export const BANNER_STEP_MS = 9_000;

const PHASES = [
  {
    untilHours: 4,
    title: "0–4 h · Digestão",
    body: "Seu corpo ainda usa a energia da última refeição. O açúcar no sangue sobe e começa a voltar ao normal.",
  },
  {
    untilHours: 8,
    title: "4–8 h · Açúcar estável",
    body: "A insulina começa a cair. O fígado libera o glicogênio guardado para manter a glicose estável.",
  },
  {
    untilHours: 12,
    title: "8–12 h · Reserva de glicogênio",
    body: "A reserva de glicogênio do fígado vai diminuindo. A fome pode aparecer em ondas.",
  },
  {
    untilHours: 16,
    title: "12–16 h · Troca de combustível",
    body: "Com pouco glicogênio, o corpo passa a usar mais gordura como fonte de energia.",
  },
  {
    untilHours: 18,
    title: "16–18 h · Cetose leve",
    body: "O fígado começa a produzir corpos cetônicos a partir da gordura. Eles também abastecem o cérebro.",
  },
  {
    untilHours: 24,
    title: "18–24 h · Cetose",
    body: "A produção de cetonas aumenta. A reciclagem celular, chamada autofagia, começa a ganhar ritmo.",
  },
  {
    untilHours: Number.POSITIVE_INFINITY,
    title: "24 h ou mais · Autofagia",
    body: "Depois de cerca de 24 h, a autofagia tende a aumentar. Jejuns longos pedem acompanhamento médico.",
  },
];

const TIPS = [
  "Água, café e chá sem açúcar não quebram o jejum.",
  "A fome costuma vir em ondas de 15 a 20 minutos e passa sozinha.",
  "Os horários das fases são aproximados e variam com a última refeição e a atividade física.",
  "Se sentir tontura ou mal-estar, encerre o jejum e coma algo leve.",
];

export function fastingPhase(elapsedMs: number, targetMs: number) {
  if (elapsedMs >= targetMs) return null;
  const hours = elapsedMs / HOUR_MS;
  return PHASES.find((phase) => hours < phase.untilHours) ?? null;
}

interface BannerInput {
  enabled: boolean;
  openedMs: number;
  elapsedMs: number;
  targetMs: number;
}

export type FastingBannerContent =
  | { kind: "entrance" }
  | { kind: "message"; title: string; body: string };

export function bannerContent({
  enabled,
  openedMs,
  elapsedMs,
  targetMs,
}: BannerInput): FastingBannerContent | null {
  const phase = fastingPhase(elapsedMs, targetMs);
  if (!enabled || !phase) return null;
  if (openedMs < ENTRANCE_MS) return { kind: "entrance" };

  const step = Math.floor((openedMs - ENTRANCE_MS) / BANNER_STEP_MS);
  if (step % 2 === 0) return { kind: "message", title: phase.title, body: phase.body };

  return { kind: "message", title: "Dica", body: TIPS[((step - 1) / 2) % TIPS.length] };
}
