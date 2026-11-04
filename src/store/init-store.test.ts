import { Database } from "bun:sqlite";
import { describe, expect, test } from "bun:test";
import { createStore } from "tinybase";
import { bootStore, createLoadErrorTracker } from "./init-store";
import { createTestPersister } from "./test-persister";

const SESSION_CELLS = {
  protocolId: "protocol-2",
  startedAt: 1,
  endedAt: 2,
  targetDurationMs: 1,
  actualDurationMs: 1,
  status: "completed",
};

async function seedDatabase(db: Database, ids: string[]) {
  const store = createStore();
  ids.forEach((id) => store.setRow("sessions", id, SESSION_CELLS));
  const persister = createTestPersister(store, db);
  await persister.save();
  await persister.destroy();
}

function sessionIds(db: Database) {
  const rows = db.query('SELECT "_id" AS id FROM "sessions"').all() as { id: string }[];
  return rows.map((row) => row.id).toSorted();
}

function createFlakyDatabase(db: Database) {
  const state = { broken: true };
  const flaky = new Proxy(db, {
    get(target, property) {
      if (property === "query") {
        return (sql: string) => {
          if (state.broken) throw new Error("disco indisponível");
          return target.query(sql);
        };
      }
      return Reflect.get(target, property);
    },
  });
  return { flaky, state };
}

describe("initStore", () => {
  test("rejeita com banco fechado e nao semeia", async () => {
    const db = new Database(":memory:");
    db.close();
    const store = createStore();
    const loadErrors = createLoadErrorTracker();
    const persister = createTestPersister(store, db, loadErrors.onIgnoredError);

    await expect(bootStore(store, persister, loadErrors)).rejects.toThrow("closed database");

    expect(store.getRowCount("protocols")).toBe(0);
  });

  test("rejeita quando o load resolve com erro ignorado", async () => {
    const error = new Error("falha de leitura");
    const store = createStore();
    store.setRow("sessions", "test-1", SESSION_CELLS);
    const loadErrors = createLoadErrorTracker();
    let autoSaveCalls = 0;
    const persister = {
      load: async () => loadErrors.onIgnoredError(error),
      startAutoSave: async () => {
        autoSaveCalls++;
      },
    };

    await expect(bootStore(store, persister, loadErrors)).rejects.toBe(error);

    expect(store.hasRow("sessions", "test-1")).toBe(true);
    expect(store.getRowCount("protocols")).toBe(0);
    expect(autoSaveCalls).toBe(0);
  });

  test("rejeita quando o erro ignorado nao tem valor", async () => {
    const store = createStore();
    const loadErrors = createLoadErrorTracker();
    let autoSaveCalls = 0;
    const persister = {
      load: async () => loadErrors.onIgnoredError(undefined),
      startAutoSave: async () => {
        autoSaveCalls++;
      },
    };

    const rejected = await bootStore(store, persister, loadErrors).then(
      () => false,
      () => true,
    );

    expect(rejected).toBe(true);
    expect(store.getRowCount("protocols")).toBe(0);
    expect(autoSaveCalls).toBe(0);
  });

  test("preserva as 3 sessoes do arquivo quando o load falha", async () => {
    const db = new Database(":memory:");
    await seedDatabase(db, ["session-1", "session-2", "session-3"]);
    const { flaky, state } = createFlakyDatabase(db);
    const store = createStore();
    const loadErrors = createLoadErrorTracker();
    const persister = createTestPersister(store, flaky, loadErrors.onIgnoredError);

    await expect(bootStore(store, persister, loadErrors)).rejects.toThrow("disco indisponível");
    state.broken = false;
    store.setRow("sessions", "session-4", SESSION_CELLS);
    await Bun.sleep(50);

    expect(sessionIds(db)).toEqual(["session-1", "session-2", "session-3"]);
  });

  test("semeia o banco vazio e liga o auto-save", async () => {
    const db = new Database(":memory:");
    const store = createStore();
    const loadErrors = createLoadErrorTracker();
    const persister = createTestPersister(store, db, loadErrors.onIgnoredError);

    await bootStore(store, persister, loadErrors);

    const protocols = db.query('SELECT "_id" AS id FROM "protocols"').all() as { id: string }[];
    expect(protocols.map((row) => row.id).toSorted()).toEqual([
      "protocol-1",
      "protocol-2",
      "protocol-3",
      "protocol-4",
      "protocol-5",
      "protocol-6",
    ]);

    store.setRow("sessions", "session-1", SESSION_CELLS);
    await Bun.sleep(50);

    expect(sessionIds(db)).toEqual(["session-1"]);
    await persister.destroy();
  });

  test("apaga test e mantem session", async () => {
    const db = new Database(":memory:");
    await seedDatabase(db, ["test-1", "session-1"]);
    const store = createStore();
    const loadErrors = createLoadErrorTracker();
    const persister = createTestPersister(store, db, loadErrors.onIgnoredError);

    await bootStore(store, persister, loadErrors);

    expect(store.hasRow("sessions", "test-1")).toBe(false);
    expect(store.hasRow("sessions", "session-1")).toBe(true);
    expect(sessionIds(db)).toEqual(["session-1"]);
    await persister.destroy();
  });
});
