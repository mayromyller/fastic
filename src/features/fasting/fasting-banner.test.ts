import { describe, expect, test } from "bun:test";
import { HOUR_MS } from "@/features/streak/test-sessions";
import { bannerContent, BANNER_STEP_MS, ENTRANCE_MS, fastingPhase } from "./fasting-banner";

const TARGET_MS = 16 * HOUR_MS;
const MINUTE_MS = 60_000;

function contentAt(openedMs: number) {
  return bannerContent({ enabled: true, openedMs, elapsedMs: 2 * HOUR_MS, targetMs: TARGET_MS });
}

function titleAt(step: number) {
  const content = contentAt(ENTRANCE_MS + step * BANNER_STEP_MS);
  return content?.kind === "message" ? [content.title, content.body] : null;
}

describe("fastingPhase", () => {
  test("limites das faixas", () => {
    expect(fastingPhase(4 * HOUR_MS - MINUTE_MS, TARGET_MS)?.title).toBe("0–4 h · Digestão");
    expect(fastingPhase(4 * HOUR_MS, TARGET_MS)?.title).toBe("4–8 h · Açúcar estável");
    expect(fastingPhase(24 * HOUR_MS, 36 * HOUR_MS)?.title).toBe("24 h ou mais · Autofagia");
  });

  test("autofagia so em meta acima de 24 h", () => {
    expect(fastingPhase(24 * HOUR_MS - 1, 24 * HOUR_MS)?.title).toBe("18–24 h · Cetose");
    expect(fastingPhase(24 * HOUR_MS, 24 * HOUR_MS)).toBeNull();
  });
});

describe("bannerTiming", () => {
  test("entrada dura 4 segundos", () => {
    expect(ENTRANCE_MS).toBe(4_000);
    expect(contentAt(ENTRANCE_MS - 1)).toEqual({ kind: "entrance" });
    expect(contentAt(ENTRANCE_MS)?.kind).toBe("message");
  });
});

describe("bannerContent", () => {
  test("alterna fase e dica a cada 9 segundos", () => {
    expect(BANNER_STEP_MS).toBe(9_000);
    expect(titleAt(0)?.[0]).toBe("0–4 h · Digestão");
    expect(titleAt(1)).toEqual(["Dica", "Água, café e chá sem açúcar não quebram o jejum."]);
    expect(titleAt(2)?.[0]).toBe("0–4 h · Digestão");
    expect(titleAt(3)?.[1]).toContain("ondas de 15 a 20 minutos");
    expect(titleAt(5)?.[1]).toContain("horários das fases são aproximados");
    expect(titleAt(7)?.[1]).toContain("tontura ou mal-estar");
    expect(titleAt(9)?.[1]).toContain("não quebram o jejum");
  });

  test("desligado nao mostra banner", () => {
    const input = { openedMs: 0, elapsedMs: HOUR_MS, targetMs: TARGET_MS };

    expect(bannerContent({ ...input, enabled: false })).toBeNull();
    expect(bannerContent({ ...input, openedMs: ENTRANCE_MS, enabled: false })).toBeNull();
    expect(bannerContent({ ...input, enabled: true })).toEqual({ kind: "entrance" });
  });

  test("na meta nao mostra banner", () => {
    expect(
      bannerContent({ enabled: true, openedMs: 0, elapsedMs: TARGET_MS, targetMs: TARGET_MS }),
    ).toBeNull();
  });
});
