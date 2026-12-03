import { z } from 'zod';
import { DECK_TYPES } from './deck.ts';
import { LIMITS } from './model.ts';

/** Befehle, die ein Browser über den WebSocket senden darf. */
export const clientCommandSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('addStory'),
    title: z.string().trim().min(1).max(LIMITS.storyTitleMax),
    link: z.url().max(2000).optional(),
  }),
  z.object({ type: z.literal('removeStory'), storyId: z.string().min(1).max(64) }),
  z.object({
    type: z.literal('reorderStories'),
    storyIds: z.array(z.string().min(1).max(64)).max(LIMITS.storiesPerSession),
  }),
  z.object({ type: z.literal('startRound'), storyId: z.string().min(1).max(64) }),
  z.object({ type: z.literal('vote'), card: z.string().min(1).max(16) }),
  z.object({ type: z.literal('retractVote') }),
  z.object({ type: z.literal('reveal') }),
  z.object({ type: z.literal('revote') }),
  z.object({ type: z.literal('finalize'), card: z.string().min(1).max(16) }),
]);
export type ClientCommand = z.infer<typeof clientCommandSchema>;

/** Befehle, die nur das Gateway auslöst (Verbindungsereignisse). */
export type SystemCommand =
  | { type: 'join'; participantId: string; name: string; observer?: boolean }
  | { type: 'setOnline'; participantId: string; online: boolean };

export type Command = ClientCommand | SystemCommand;

/** Nachrichten vom Browser an den Server. */
export const clientMessageSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('join'),
    sessionId: z.string().min(1).max(64),
    name: z
      .string()
      .max(LIMITS.participantNameMax * 2)
      .optional(),
    token: z.string().min(1).max(64).optional(),
    observer: z.boolean().optional(),
  }),
  z.object({ kind: z.literal('command'), command: clientCommandSchema }),
]);
export type ClientMessage = z.infer<typeof clientMessageSchema>;

export const createSessionRequestSchema = z.object({
  name: z.string().trim().min(1).max(LIMITS.sessionNameMax),
  deck: z.enum(DECK_TYPES).default('fibonacci'),
  moderatorName: z.string().trim().min(LIMITS.participantNameMin).max(LIMITS.participantNameMax),
});
export type CreateSessionRequest = z.infer<typeof createSessionRequestSchema>;
