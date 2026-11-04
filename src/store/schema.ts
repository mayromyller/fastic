import type { Session } from "@/features/fasting/session";
import type { Protocol } from "@/features/protocols/protocol";
import type { Settings } from "@/features/settings/settings";

export type ProtocolRow = Omit<Protocol, "id">;
export type SessionRow = Omit<Session, "id">;
export type SettingsRow = Omit<Settings, "id">;
