import type { DeckType } from './deck.ts';
import { domainError, type DomainError } from './errors.ts';
import { LIMITS, type Session } from './model.ts';
import { err, ok, type Result } from './result.ts';

export interface CreateSessionParams {
  id: string;
  name: string;
  deck: DeckType;
  moderatorId: string;
  moderatorName: string;
  now: Date;
}

/** US-1: Wer die Session anlegt, ist Moderator (R10). */
export function createSession(params: CreateSessionParams): Result<Session, DomainError> {
  const name = normalizeName(params.moderatorName);
  if (!isValidName(name)) {
    return err(domainError('NAME_INVALID', 'Der Name muss 1 bis 30 Zeichen lang sein.'));
  }
  return ok({
    id: params.id,
    name: params.name.trim(),
    deck: params.deck,
    moderatorId: params.moderatorId,
    participants: [{ id: params.moderatorId, name, online: false, observer: false }],
    stories: [],
    round: null,
    lastActivity: params.now.toISOString(),
  });
}

export function normalizeName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function isValidName(name: string): boolean {
  return name.length >= LIMITS.participantNameMin && name.length <= LIMITS.participantNameMax;
}

/** R11: Sessions ohne Aktivität werden nach 24 Stunden gelöscht. */
export function isExpired(session: Session, now: Date): boolean {
  return now.getTime() - Date.parse(session.lastActivity) >= LIMITS.inactivityMs;
}
