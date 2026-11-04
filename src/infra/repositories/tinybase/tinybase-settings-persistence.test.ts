import { Database } from "bun:sqlite";
import { describe, expect, test } from "bun:test";
import { createStore } from "tinybase";
import type { Settings } from "@/features/settings/settings";
import { createTestPersister } from "@/store/test-persister";
import { createTinybaseSettingsRepository } from "./tinybase-settings-repository";

const customSettings: Settings = {
  id: "default",
  userName: "Ana",
  defaultProtocolId: "protocol-3",
  showFastingTips: false,
  notifyOnGoal: false,
  reminderEnabled: true,
  reminderTime: "07:30",
  weekStartsOn: "monday",
};

async function saveToDatabase(db: Database, settings: Settings) {
  const store = createStore();
  const persister = createTestPersister(store, db);
  await persister.load();
  createTinybaseSettingsRepository(store).save(settings);
  await persister.save();
  await persister.destroy();
}

async function loadRepository(db: Database) {
  const store = createStore();
  const persister = createTestPersister(store, db);
  await persister.load();
  await persister.destroy();
  return { repository: createTinybaseSettingsRepository(store), store };
}

describe("settings persistence", () => {
  test("os 8 campos voltam iguais do SQLite", async () => {
    const db = new Database(":memory:");

    await saveToDatabase(db, customSettings);
    const { repository } = await loadRepository(db);

    expect(repository.get()).toEqual(customSettings);
  });

  test("dois saves deixam uma linha default", async () => {
    const db = new Database(":memory:");

    await saveToDatabase(db, customSettings);
    await saveToDatabase(db, { ...customSettings, userName: "Bia" });

    const rows = db.query('SELECT "_id" AS id, "userName" FROM "settings"').all();
    expect(rows).toEqual([{ id: "default", userName: "Bia" }]);
  });

  test("salvar o que foi lido nao muda nada", async () => {
    const db = new Database(":memory:");

    await saveToDatabase(db, customSettings);
    const first = await loadRepository(db);
    await saveToDatabase(db, first.repository.get());
    const second = await loadRepository(db);

    expect(second.repository.get()).toEqual(customSettings);
  });

  test("normaliza booleanos vindos do SQLite", async () => {
    const db = new Database(":memory:");

    await saveToDatabase(db, { ...customSettings, showFastingTips: false, reminderEnabled: true });
    const { repository, store } = await loadRepository(db);

    expect(store.getCell("settings", "default", "reminderEnabled")).toBe(1);
    expect(store.getCell("settings", "default", "showFastingTips")).toBe(0);
    expect(repository.get().reminderEnabled).toBe(true);
    expect(repository.get().showFastingTips).toBe(false);
  });

  test("o banco tem so as 3 tabelas", async () => {
    const db = new Database(":memory:");
    const store = createStore();
    const persister = createTestPersister(store, db);
    await persister.load();
    store.setRow("protocols", "protocol-1", { label: "13:11" });
    store.setRow("sessions", "session-1", { protocolId: "protocol-1" });
    createTinybaseSettingsRepository(store).save(customSettings);
    await persister.save();

    const tables = db
      .query("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
      .all();

    expect(tables).toEqual([{ name: "protocols" }, { name: "sessions" }, { name: "settings" }]);
  });
});
