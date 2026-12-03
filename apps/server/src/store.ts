import type { ParticipantId, Session } from '@velocity-royale/domain';

/** Session plus die Tokens, über die Browser sich als Teilnehmer ausweisen. */
export interface SessionRecord {
  session: Session;
  tokens: Map<string, ParticipantId>;
}

export interface SessionStore {
  get(id: string): SessionRecord | undefined;
  save(record: SessionRecord): void;
  delete(id: string): void;
  listInactiveSince(cutoff: Date): string[];
  size(): number;
}

export class InMemorySessionStore implements SessionStore {
  private readonly records = new Map<string, SessionRecord>();

  get(id: string): SessionRecord | undefined {
    return this.records.get(id);
  }

  save(record: SessionRecord): void {
    this.records.set(record.session.id, record);
  }

  delete(id: string): void {
    this.records.delete(id);
  }

  size(): number {
    return this.records.size;
  }

  listInactiveSince(cutoff: Date): string[] {
    return [...this.records.values()]
      .filter((r) => Date.parse(r.session.lastActivity) <= cutoff.getTime())
      .map((r) => r.session.id);
  }
}
