import { DECKS, type DeckType } from './deck.ts';
import { evaluate, type Evaluation } from './evaluate.ts';
import type { Card, Participant, ParticipantId, Session, Story } from './model.ts';

export interface ParticipantView extends Participant {
  isModerator: boolean;
  hasVoted: boolean;
}

export interface RoundView {
  storyId: string;
  revealed: boolean;
  /** Nur nach dem Aufdecken gefüllt: Karte je Teilnehmer (Prinzip 4). */
  votes: Record<ParticipantId, Card> | null;
  /** Die eigene Karte des Betrachters, auch vor dem Aufdecken. */
  myVote: Card | null;
  voteCount: number;
  /** R3: Alle Online-Teilnehmenden haben abgestimmt (Hinweis für den Moderator). */
  allOnlineVoted: boolean;
  /** Auswertung nach R2, R4–R7 – nur nach dem Aufdecken, sonst null. */
  evaluation: Evaluation | null;
}

export interface SessionSnapshot {
  id: string;
  name: string;
  deck: DeckType;
  cards: readonly Card[];
  me: ParticipantId;
  isModerator: boolean;
  participants: ParticipantView[];
  stories: Story[];
  round: RoundView | null;
}

/** Sicht eines Betrachters: verdeckte Karten anderer werden entfernt. */
export function view(state: Session, viewer: ParticipantId): SessionSnapshot {
  const votes = state.round?.votes ?? {};
  return {
    id: state.id,
    name: state.name,
    deck: state.deck,
    cards: DECKS[state.deck],
    me: viewer,
    isModerator: viewer === state.moderatorId,
    participants: state.participants.map((p) => ({
      ...p,
      isModerator: p.id === state.moderatorId,
      hasVoted: p.id in votes,
    })),
    stories: state.stories,
    round: state.round
      ? {
          storyId: state.round.storyId,
          revealed: state.round.revealed,
          votes: state.round.revealed ? { ...state.round.votes } : null,
          myVote: state.round.votes[viewer] ?? null,
          voteCount: Object.keys(state.round.votes).length,
          allOnlineVoted: allOnlineVoted(state.participants, state.round.votes),
          evaluation: state.round.revealed ? evaluate(state.round.votes, state.deck) : null,
        }
      : null,
  };
}

function allOnlineVoted(participants: Participant[], votes: Record<ParticipantId, Card>): boolean {
  // Offline-Teilnehmende und Beobachter zählen nicht.
  const online = participants.filter((p) => p.online && !p.observer);
  return online.length > 0 && online.every((p) => p.id in votes);
}
