import { isCardInDeck } from './deck.ts';
import { evaluableCards } from './evaluate.ts';
import type { Command } from './commands.ts';
import { domainError, type DomainError } from './errors.ts';
import { LIMITS, type ParticipantId, type Session, type Story } from './model.ts';
import { err, ok, type Result } from './result.ts';
import { isValidName, normalizeName } from './session.ts';

type Outcome = Result<Session, DomainError>;

/** Wendet einen Befehl auf den Zustand an: neuer Zustand oder fachlicher Fehler. */
export function apply(state: Session, cmd: Command, actor: ParticipantId, now: Date): Outcome {
  const result = dispatch(state, cmd, actor);
  if (!result.ok) return result;
  return ok({ ...result.value, lastActivity: now.toISOString() });
}

function dispatch(state: Session, cmd: Command, actor: ParticipantId): Outcome {
  if (cmd.type === 'join') return join(state, cmd.participantId, cmd.name, cmd.observer ?? false);

  if (!state.participants.some((p) => p.id === actor)) {
    return err(domainError('NOT_A_PARTICIPANT', 'Du bist kein Teilnehmer dieser Session.'));
  }

  switch (cmd.type) {
    case 'setOnline':
      return setOnline(state, cmd.participantId, cmd.online);
    case 'vote':
    case 'retractVote':
      if (state.participants.find((p) => p.id === actor)?.observer) {
        return err(domainError('NOT_A_VOTER', 'Beobachter schätzen nicht mit.'));
      }
      return cmd.type === 'vote' ? vote(state, actor, cmd.card) : retractVote(state, actor);
  }

  // Ab hier nur Moderatoraktionen (R10).
  if (actor !== state.moderatorId) {
    return err(domainError('NOT_MODERATOR', 'Nur der Moderator darf das.'));
  }

  switch (cmd.type) {
    case 'addStory':
      return addStory(state, cmd.title, cmd.link);
    case 'removeStory':
      return removeStory(state, cmd.storyId);
    case 'reorderStories':
      return reorderStories(state, cmd.storyIds);
    case 'startRound':
      return startRound(state, cmd.storyId);
    case 'reveal':
      return reveal(state);
    case 'revote':
      return revote(state);
    case 'finalize':
      return finalize(state, cmd.card);
  }
}

// --- session ---------------------------------------------------------------

function join(
  state: Session,
  participantId: ParticipantId,
  rawName: string,
  observer: boolean,
): Outcome {
  const name = normalizeName(rawName);
  if (!isValidName(name)) {
    return err(domainError('NAME_INVALID', 'Der Name muss 1 bis 30 Zeichen lang sein.'));
  }
  const taken = state.participants.some((p) => p.name.toLowerCase() === name.toLowerCase());
  if (taken) {
    return err(domainError('NAME_TAKEN', 'Dieser Name ist in der Session schon vergeben.'));
  }
  if (state.participants.length >= LIMITS.participantsPerSession) {
    return err(domainError('SESSION_FULL', 'Die Session ist voll.'));
  }
  return ok({
    ...state,
    participants: [...state.participants, { id: participantId, name, online: true, observer }],
  });
}

/** R8: Wer offline geht, bleibt Teilnehmer; seine Karte bleibt gültig. */
function setOnline(state: Session, participantId: ParticipantId, online: boolean): Outcome {
  return ok({
    ...state,
    participants: state.participants.map((p) => (p.id === participantId ? { ...p, online } : p)),
  });
}

// --- stories ---------------------------------------------------------------

function addStory(state: Session, title: string, link: string | undefined): Outcome {
  if (state.stories.length >= LIMITS.storiesPerSession) {
    return err(
      domainError('STORY_LIMIT_REACHED', 'Es können keine weiteren Stories angelegt werden.'),
    );
  }
  const story: Story = { id: nextStoryId(state), title: title.trim(), status: 'open' };
  if (link) story.link = link;
  return ok({ ...state, stories: [...state.stories, story] });
}

function removeStory(state: Session, storyId: string): Outcome {
  const story = state.stories.find((s) => s.id === storyId);
  if (!story) return err(domainError('STORY_NOT_FOUND', 'Diese Story gibt es nicht.'));
  if (state.round?.storyId === storyId) {
    return err(
      domainError('STORY_LOCKED', 'Eine Story in der laufenden Runde kann nicht gelöscht werden.'),
    );
  }
  return ok({ ...state, stories: state.stories.filter((s) => s.id !== storyId) });
}

function reorderStories(state: Session, storyIds: string[]): Outcome {
  const current = state.stories.map((s) => s.id);
  const samePermutation =
    storyIds.length === current.length &&
    new Set(storyIds).size === storyIds.length &&
    storyIds.every((id) => current.includes(id));
  if (!samePermutation) {
    return err(
      domainError(
        'INVALID_ORDER',
        'Die neue Reihenfolge muss alle Stories genau einmal enthalten.',
      ),
    );
  }
  const byId = new Map(state.stories.map((s) => [s.id, s]));
  return ok({ ...state, stories: storyIds.map((id) => byId.get(id) as Story) });
}

function nextStoryId(state: Session): string {
  const max = state.stories.reduce((m, s) => Math.max(m, Number(s.id.slice(1))), 0);
  return `s${max + 1}`;
}

// --- voting ----------------------------------------------------------------

/** US-4: Es ist immer höchstens eine Story in Schätzung oder aufgedeckt. */
function startRound(state: Session, storyId: string): Outcome {
  const story = state.stories.find((s) => s.id === storyId);
  if (!story) return err(domainError('STORY_NOT_FOUND', 'Diese Story gibt es nicht.'));
  if (state.round) {
    return err(domainError('ROUND_IN_PROGRESS', 'Es läuft bereits eine Runde.'));
  }
  if (story.status !== 'open') {
    return err(domainError('STORY_LOCKED', 'Nur offene Stories können geschätzt werden.'));
  }
  return ok({
    ...state,
    stories: withStatus(state.stories, storyId, 'estimating'),
    round: { storyId, votes: {}, revealed: false },
  });
}

/** US-5: verdeckt schätzen, bis zum Aufdecken änderbar. */
function vote(state: Session, actor: ParticipantId, card: string): Outcome {
  const check = requireOpenRound(state);
  if (check) return err(check);
  if (!isCardInDeck(state.deck, card)) {
    return err(domainError('CARD_NOT_IN_DECK', 'Diese Karte gehört nicht zum Kartensatz.'));
  }
  const round = state.round!;
  return ok({ ...state, round: { ...round, votes: { ...round.votes, [actor]: card } } });
}

function retractVote(state: Session, actor: ParticipantId): Outcome {
  const check = requireOpenRound(state);
  if (check) return err(check);
  const round = state.round!;
  const votes = Object.fromEntries(Object.entries(round.votes).filter(([id]) => id !== actor));
  return ok({ ...state, round: { ...round, votes } });
}

/** US-6 und R3: Aufdecken, sobald mindestens eine Karte liegt. */
function reveal(state: Session): Outcome {
  const check = requireOpenRound(state);
  if (check) return err(check);
  const round = state.round!;
  if (Object.keys(round.votes).length === 0) {
    return err(
      domainError('NO_VOTES', 'Aufdecken ist erst möglich, wenn mindestens eine Karte liegt.'),
    );
  }
  return ok({
    ...state,
    stories: withStatus(state.stories, round.storyId, 'revealed'),
    round: { ...round, revealed: true },
  });
}

// --- result ----------------------------------------------------------------

/** US-8 und R9: Neu schätzen löscht alle Karten; die Story ist wieder in Schätzung. */
function revote(state: Session): Outcome {
  const round = state.round;
  if (!round) return err(domainError('NO_ACTIVE_ROUND', 'Es läuft keine Runde.'));
  if (!round.revealed) {
    return err(
      domainError('ROUND_NOT_REVEALED', 'Neu schätzen ist erst nach dem Aufdecken möglich.'),
    );
  }
  return ok({
    ...state,
    stories: withStatus(state.stories, round.storyId, 'estimating'),
    round: { storyId: round.storyId, votes: {}, revealed: false },
  });
}

/** US-8 und PE-1: Endwert ist eine auswertbare Karte des Satzes; danach ist die Story geschätzt. */
function finalize(state: Session, card: string): Outcome {
  const round = state.round;
  if (!round) return err(domainError('NO_ACTIVE_ROUND', 'Es läuft keine Runde.'));
  if (!round.revealed) {
    return err(
      domainError(
        'ROUND_NOT_REVEALED',
        'Der Endwert kann erst nach dem Aufdecken festgelegt werden.',
      ),
    );
  }
  if (!evaluableCards(state.deck).includes(card)) {
    return err(
      domainError(
        'INVALID_FINAL_VALUE',
        'Der Endwert muss eine Zahl- bzw. Größenkarte des Kartensatzes sein.',
      ),
    );
  }
  return ok({
    ...state,
    stories: state.stories.map((s) =>
      s.id === round.storyId ? { ...s, status: 'estimated', finalValue: card } : s,
    ),
    round: null,
  });
}

function requireOpenRound(state: Session): DomainError | null {
  if (!state.round) return domainError('NO_ACTIVE_ROUND', 'Es läuft keine Runde.');
  if (state.round.revealed) {
    return domainError('ROUND_REVEALED', 'Die Karten sind schon aufgedeckt.');
  }
  return null;
}

function withStatus(stories: Story[], storyId: string, status: Story['status']): Story[] {
  return stories.map((s) => (s.id === storyId ? { ...s, status } : s));
}
