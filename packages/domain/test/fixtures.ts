import { apply, createSession, type Command, type Session } from '../src/index.ts';

export const NOW = new Date('2026-11-26T10:00:00.000Z');

export function unwrap<T>(result: { ok: true; value: T } | { ok: false; error: unknown }): T {
  if (!result.ok) throw new Error(`Erwartet ok, bekam ${JSON.stringify(result.error)}`);
  return result.value;
}

/** Session mit Moderator "mod" und den Teilnehmenden "anna" und "ben" (alle online). */
export function sessionWithTeam(deck: Session['deck'] = 'fibonacci'): Session {
  let s = unwrap(
    createSession({
      id: 'sess',
      name: 'Refinement',
      deck,
      moderatorId: 'mod',
      moderatorName: 'Mo',
      now: NOW,
    }),
  );
  s = run(s, 'mod', { type: 'setOnline', participantId: 'mod', online: true });
  s = run(s, 'anna', { type: 'join', participantId: 'anna', name: 'Anna' });
  s = run(s, 'ben', { type: 'join', participantId: 'ben', name: 'Ben' });
  return s;
}

export function run(state: Session, actor: string, cmd: Command, now = NOW): Session {
  return unwrap(apply(state, cmd, actor, now));
}

export function errorCode(state: Session, actor: string, cmd: Command): string | undefined {
  const result = apply(state, cmd, actor, NOW);
  return result.ok ? undefined : result.error.code;
}

/** Session mit zwei Stories und laufender Runde für s1. */
export function roundInProgress(): Session {
  let s = sessionWithTeam();
  s = run(s, 'mod', { type: 'addStory', title: 'Login' });
  s = run(s, 'mod', { type: 'addStory', title: 'Logout' });
  return run(s, 'mod', { type: 'startRound', storyId: 's1' });
}
