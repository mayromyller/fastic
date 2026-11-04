import type { SessionRepository } from "@/features/fasting/session-repository";
import type { ProtocolRepository } from "@/features/protocols/protocol-repository";

export type Repositories = {
  protocol: ProtocolRepository;
  session: SessionRepository;
};
