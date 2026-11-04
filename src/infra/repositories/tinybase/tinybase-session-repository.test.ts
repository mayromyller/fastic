import { describe, expect, test } from "bun:test";
import { createStore } from "tinybase";
import type { Session } from "@/features/fasting/session";
import { buildCustomProtocol } from "@/features/protocols/custom-protocol";
import { createTinybaseProtocolRepository } from "./tinybase-protocol-repository";
import { createTinybaseSessionRepository } from "./tinybase-session-repository";

function buildSession(overrides: Partial<Session> = {}): Session {
  return {
    id: "session-1",
    protocolId: "protocol-3",
    protocolLabel: "18:6",
    startedAt: 1000,
    endedAt: null,
    targetDurationMs: 64_800_000,
    actualDurationMs: null,
    status: "active",
    ...overrides,
  };
}

describe("session repository", () => {
  test("preserva endedAt e actualDurationMs nulos", () => {
    const repository = createTinybaseSessionRepository(createStore());
    const session = buildSession();

    repository.save(session);

    expect(repository.findById("session-1")).toEqual(session);
    expect(repository.findAll()).toEqual([session]);
    expect(repository.findById("session-1")?.endedAt).toBeNull();
    expect(repository.findById("session-1")?.actualDurationMs).toBeNull();
  });

  test("findById devolve null para id desconhecido", () => {
    const repository = createTinybaseSessionRepository(createStore());

    expect(repository.findById("session-0")).toBeNull();
  });

  test("findActive cobre os 4 casos", () => {
    const repository = createTinybaseSessionRepository(createStore());
    expect(repository.findActive()).toBeNull();

    const completed = buildSession({
      id: "session-1",
      endedAt: 2000,
      actualDurationMs: 1000,
      status: "completed",
    });
    repository.save(completed);
    expect(repository.findActive()).toBeNull();

    const active = buildSession({ id: "session-2" });
    repository.save(active);
    expect(repository.findActive("protocol-2")).toBeNull();
    expect(repository.findActive()).toEqual(active);
  });

  test("findActive encontra a sessao do protocolo pedido", () => {
    const repository = createTinybaseSessionRepository(createStore());
    const active = buildSession({ id: "session-2", protocolId: "protocol-3" });
    repository.save(active);

    expect(repository.findActive("protocol-3")).toEqual(active);
  });

  test("protocolLabel nao muda quando o personalizado muda", () => {
    const store = createStore();
    const sessions = createTinybaseSessionRepository(store);
    const protocols = createTinybaseProtocolRepository(store);
    protocols.save(buildCustomProtocol(18, 6));
    sessions.save(buildSession({ protocolId: "protocol-6", protocolLabel: "18:6" }));

    protocols.save(buildCustomProtocol(20, 4));

    expect(protocols.findById("protocol-6")?.label).toBe("20:4");
    expect(sessions.findById("session-1")?.protocolLabel).toBe("18:6");
  });

  test("subscribe avisa no save e para ao cancelar", () => {
    const repository = createTinybaseSessionRepository(createStore());
    let calls = 0;
    const unsubscribe = repository.subscribe(() => {
      calls++;
    });

    repository.save(buildSession({ id: "session-1" }));
    expect(calls).toBe(1);

    unsubscribe();
    repository.save(buildSession({ id: "session-2" }));
    expect(calls).toBe(1);
  });
});
