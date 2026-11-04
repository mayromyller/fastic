import type { SessionRepository } from "@/features/fasting/session-repository";
import type { ProtocolRepository } from "@/features/protocols/protocol-repository";
import type { SettingsRepository } from "@/features/settings/settings-repository";

export type Repositories = {
  protocol: ProtocolRepository;
  session: SessionRepository;
  settings: SettingsRepository;
};
