import { describe, expect, test } from "bun:test";
import { activeSession } from "@/features/streak/test-sessions";
import { CUSTOM_PROTOCOL_ID } from "./custom-protocol";
import type { Protocol } from "./protocol";
import type { ProtocolRepository } from "./protocol-repository";
import { protocolGuard, protocolSelection, saveCustomProtocol } from "./protocol-selection";

function fixedProtocol(id: string, label: string): Protocol {
  return {
    id,
    label,
    levelLabel: "AVANÇADO",
    level: "avancado",
    fastHours: 18,
    eatHours: 6,
    iconName: "Flame",
    accent: "orange",
  };
}

const emptyCustom: Protocol = {
  ...fixedProtocol(CUSTOM_PROTOCOL_ID, "Personalizado"),
  level: "personalizado",
};

const PROTOCOLS = [
  fixedProtocol("protocol-2", "16:8"),
  fixedProtocol("protocol-3", "18:6"),
  fixedProtocol("protocol-4", "20:4"),
  emptyCustom,
];

function selectedIds(items: { id: string; isSelected: boolean }[]) {
  return items.filter((item) => item.isSelected).map((item) => item.id);
}

function createProtocolRepository(initial: Protocol[]) {
  const protocols = new Map(initial.map((protocol) => [protocol.id, protocol]));
  const repository: ProtocolRepository = {
    findAll: () => [...protocols.values()],
    findById: (id) => protocols.get(id) ?? null,
    save: (protocol) => {
      protocols.set(protocol.id, protocol);
    },
    subscribe: () => () => undefined,
  };
  return repository;
}

describe("protocolSelection", () => {
  test("comeca no protocolo padrao", () => {
    const selection = protocolSelection(PROTOCOLS, "protocol-4", null);

    expect(selectedIds(selection.items)).toEqual(["protocol-4"]);
    expect(selection.selectLabel).toBe("Selecionar 20:4");
    expect(selection.hint).toBe("Seu padrão é 20:4. Toque em outro para trocar só hoje.");
  });

  test("escolha nao altera o padrao", () => {
    const selection = protocolSelection(PROTOCOLS, "protocol-2", "protocol-3");

    expect(selectedIds(selection.items)).toEqual(["protocol-3"]);
    expect(selection.selectedId).toBe("protocol-3");
    expect(selection.selectLabel).toBe("Selecionar 18:6");
    expect(selection.hint).toBe("Seu padrão é 16:8. Toque em outro para trocar só hoje.");
  });

  test("marca so o personalizado como personalizado", () => {
    const { items } = protocolSelection(PROTOCOLS, "protocol-2", null);

    expect(items.filter((item) => item.isCustom).map((item) => item.id)).toEqual([
      CUSTOM_PROTOCOL_ID,
    ]);
  });

  test("salvar personalizado grava as horas", () => {
    const repository = createProtocolRepository(PROTOCOLS);

    const pickedId = saveCustomProtocol(repository, 21, 5);

    expect(repository.findById(CUSTOM_PROTOCOL_ID)).toMatchObject({
      label: "21:5",
      fastHours: 21,
      eatHours: 5,
    });
    expect(repository.findById("protocol-3")?.label).toBe("18:6");
    expect(protocolSelection(repository.findAll(), "protocol-2", pickedId).selectLabel).toBe(
      "Selecionar 21:5",
    );
  });
});

describe("protocolGuard", () => {
  test("com jejum ativo redireciona", () => {
    const active = { ...activeSession(new Date(2026, 9, 18, 8)), protocolId: "protocol-4" };

    expect(protocolGuard(active)).toEqual({
      pathname: "/active-fast",
      params: { protocolId: "protocol-4" },
    });
  });

  test("sem jejum ativo fica no protocolo", () => {
    expect(protocolGuard(null)).toBeNull();
  });
});
