import { describe, expect, test } from "bun:test";
import { createStore } from "tinybase";
import { buildCustomProtocol } from "@/features/protocols/custom-protocol";
import { seedProtocols } from "@/store/seed";
import { createTinybaseProtocolRepository } from "./tinybase-protocol-repository";

function createSeededRepository() {
  const store = createStore();
  seedProtocols(store);
  return createTinybaseProtocolRepository(store);
}

describe("protocol repository", () => {
  test("findAll devolve os 6 protocolos com id", () => {
    const protocols = createSeededRepository().findAll();

    expect(protocols.map((protocol) => protocol.id)).toEqual([
      "protocol-1",
      "protocol-2",
      "protocol-3",
      "protocol-4",
      "protocol-5",
      "protocol-6",
    ]);
  });

  test("findById devolve o protocolo ou null", () => {
    const repository = createSeededRepository();

    expect(repository.findById("protocol-99")).toBeNull();
    expect(repository.findById("protocol-2")?.label).toBe("16:8");
  });

  test("save substitui a linha sem criar outra", () => {
    const repository = createSeededRepository();

    repository.save(buildCustomProtocol(18, 6));

    expect(repository.findById("protocol-6")?.label).toBe("18:6");
    expect(repository.findAll()).toHaveLength(6);
  });

  test("save apaga celulas que a entidade nao tem", () => {
    const store = createStore();
    seedProtocols(store);
    store.setCell("protocols", "protocol-6", "obsoleta", "valor");
    const repository = createTinybaseProtocolRepository(store);

    repository.save(buildCustomProtocol(18, 6));

    expect(store.hasCell("protocols", "protocol-6", "obsoleta")).toBe(false);
  });

  test("subscribe avisa no save e para ao cancelar", () => {
    const repository = createSeededRepository();
    let calls = 0;
    const unsubscribe = repository.subscribe(() => {
      calls++;
    });

    repository.save(buildCustomProtocol(18, 6));
    expect(calls).toBe(1);

    unsubscribe();
    repository.save(buildCustomProtocol(20, 4));
    expect(calls).toBe(1);
  });
});
