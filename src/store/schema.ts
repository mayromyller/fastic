import type { Session } from "@/features/fasting/session";
import type { Protocol } from "@/features/protocols/protocol";

export type ProtocolRow = Omit<Protocol, "id">;
export type SessionRow = Omit<Session, "id">;
