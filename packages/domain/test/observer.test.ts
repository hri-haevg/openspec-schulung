import { describe, expect, it } from 'vitest';
import { view } from '../src/index.ts';
import { errorCode, roundInProgress, run } from './fixtures.ts';

describe('Beobachter-Rolle (add-observer-role)', () => {
  const withObserver = () =>
    run(roundInProgress(), 'olga', {
      type: 'join',
      participantId: 'olga',
      name: 'Olga',
      observer: true,
    });

  it('tritt als Beobachter bei und erscheint in der Teilnehmerliste', () => {
    const s = withObserver();
    expect(s.participants.find((p) => p.id === 'olga')).toMatchObject({
      observer: true,
      online: true,
    });
  });

  it('lässt Beobachter weder schätzen noch zurückziehen', () => {
    expect(errorCode(withObserver(), 'olga', { type: 'vote', card: '5' })).toBe('NOT_A_VOTER');
    expect(errorCode(withObserver(), 'olga', { type: 'retractVote' })).toBe('NOT_A_VOTER');
  });

  it('zählt Beobachter nicht für „alle haben abgestimmt“ (R3)', () => {
    let s = withObserver();
    for (const id of ['mod', 'anna', 'ben']) s = run(s, id, { type: 'vote', card: '5' });
    expect(view(s, 'mod').round?.allOnlineVoted).toBe(true);
  });
});
