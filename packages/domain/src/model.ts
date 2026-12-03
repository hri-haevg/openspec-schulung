import type { DeckType } from './deck.ts';

export type ParticipantId = string;
export type StoryId = string;
export type Card = string;

export interface Participant {
  id: ParticipantId;
  name: string;
  online: boolean;
  /** Beobachter schauen zu, schätzen aber nicht mit. */
  observer: boolean;
}

/** Zustände einer Story laut Zustandsautomat im PRD. */
export type StoryStatus = 'open' | 'estimating' | 'revealed' | 'estimated';

export interface Story {
  id: StoryId;
  title: string;
  link?: string;
  status: StoryStatus;
  finalValue?: Card;
}

export interface Round {
  storyId: StoryId;
  votes: Record<ParticipantId, Card>;
  revealed: boolean;
}

export interface Session {
  id: string;
  name: string;
  deck: DeckType;
  moderatorId: ParticipantId;
  participants: Participant[];
  stories: Story[];
  round: Round | null;
  /** ISO-Zeitstempel der letzten Aktivität (R11). */
  lastActivity: string;
}

export const LIMITS = {
  sessionNameMax: 60,
  participantNameMin: 1,
  participantNameMax: 30,
  participantsPerSession: 20,
  storyTitleMax: 200,
  storiesPerSession: 100,
  inactivityMs: 24 * 60 * 60 * 1000,
} as const;
