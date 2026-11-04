import type { Protocol } from "./protocol";

export interface ProtocolRepository {
  findAll(): Protocol[];
  findById(id: string): Protocol | null;
  save(protocol: Protocol): void;
  subscribe(onChange: () => void): () => void;
}
