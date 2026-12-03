import { describe, expect, it } from 'vitest';
import { DECKS, view } from '../src/index.ts';
import { errorCode, roundInProgress, run, sessionWithTeam } from './fixtures.ts';

describe('Capability voting', () => {
  describe('R1 Kartensätze', () => {
    it('kennt Fibonacci und T-Shirt-Größen', () => {
      expect(DECKS.fibonacci).toEqual(['0', '1', '2', '3', '5', '8', '13', '21', '?', 'coffee']);
      expect(DECKS.tshirt).toEqual(['XS', 'S', 'M', 'L', 'XL', '?', 'coffee']);
    });

    it('lehnt Karten aus einem anderen Satz ab', () => {
      expect(errorCode(roundInProgress(), 'anna', { type: 'vote', card: 'XL' })).toBe(
        'CARD_NOT_IN_DECK',
      );
    });
  });

  describe('US-4 Runde starten', () => {
    it('setzt die Story in Schätzung und zeigt sie allen', () => {
      const s = roundInProgress();
      expect(s.stories[0]?.status).toBe('estimating');
      expect(view(s, 'anna').round).toMatchObject({ storyId: 's1', revealed: false, voteCount: 0 });
    });

    it('erlaubt höchstens eine Runde gleichzeitig', () => {
      expect(errorCode(roundInProgress(), 'mod', { type: 'startRound', storyId: 's2' })).toBe(
        'ROUND_IN_PROGRESS',
      );
    });

    it('startet keine Runde für unbekannte oder nicht offene Stories', () => {
      let s = run(sessionWithTeam(), 'mod', { type: 'addStory', title: 'A' });
      expect(errorCode(s, 'mod', { type: 'startRound', storyId: 'x' })).toBe('STORY_NOT_FOUND');
      s = { ...s, stories: [{ id: 's1', title: 'A', status: 'estimated', finalValue: '3' }] };
      expect(errorCode(s, 'mod', { type: 'startRound', storyId: 's1' })).toBe('STORY_LOCKED');
    });

    it('darf nur der Moderator', () => {
      let s = run(sessionWithTeam(), 'mod', { type: 'addStory', title: 'A' });
      expect(errorCode(s, 'anna', { type: 'startRound', storyId: 's1' })).toBe('NOT_MODERATOR');
      s = run(s, 'mod', { type: 'startRound', storyId: 's1' });
      expect(s.round).not.toBeNull();
    });
  });

  describe('US-5 Verdeckt schätzen', () => {
    it('zeigt anderen nur, dass abgestimmt wurde', () => {
      const s = run(roundInProgress(), 'anna', { type: 'vote', card: '5' });
      const forBen = view(s, 'ben');
      expect(forBen.round?.votes).toBeNull();
      expect(forBen.round?.myVote).toBeNull();
      expect(forBen.participants.find((p) => p.id === 'anna')?.hasVoted).toBe(true);
      expect(JSON.stringify([forBen.round, forBen.participants])).not.toContain('"5"');
      expect(view(s, 'anna').round?.myVote).toBe('5');
    });

    it('erlaubt Ändern und Zurückziehen bis zum Aufdecken', () => {
      let s = run(roundInProgress(), 'anna', { type: 'vote', card: '5' });
      s = run(s, 'anna', { type: 'vote', card: '8' });
      expect(s.round?.votes).toEqual({ anna: '8' });
      s = run(s, 'anna', { type: 'retractVote' });
      expect(s.round?.votes).toEqual({});
    });

    it('erlaubt dem Moderator mitzuschätzen', () => {
      expect(run(roundInProgress(), 'mod', { type: 'vote', card: '?' }).round?.votes).toEqual({
        mod: '?',
      });
    });

    it('lehnt Schätzungen ohne laufende Runde ab', () => {
      expect(errorCode(sessionWithTeam(), 'anna', { type: 'vote', card: '5' })).toBe(
        'NO_ACTIVE_ROUND',
      );
      expect(errorCode(sessionWithTeam(), 'anna', { type: 'retractVote' })).toBe('NO_ACTIVE_ROUND');
    });
  });

  describe('US-6 Aufdecken', () => {
    it('zeigt nach dem Aufdecken allen alle Werte mit Namen', () => {
      let s = run(roundInProgress(), 'anna', { type: 'vote', card: '5' });
      s = run(s, 'ben', { type: 'vote', card: '13' });
      s = run(s, 'mod', { type: 'reveal' });
      expect(s.stories[0]?.status).toBe('revealed');
      expect(view(s, 'ben').round?.votes).toEqual({ anna: '5', ben: '13' });
    });

    it('verbietet Änderungen nach dem Aufdecken', () => {
      let s = run(roundInProgress(), 'anna', { type: 'vote', card: '5' });
      s = run(s, 'mod', { type: 'reveal' });
      expect(errorCode(s, 'anna', { type: 'vote', card: '8' })).toBe('ROUND_REVEALED');
      expect(errorCode(s, 'anna', { type: 'retractVote' })).toBe('ROUND_REVEALED');
      expect(errorCode(s, 'mod', { type: 'reveal' })).toBe('ROUND_REVEALED');
    });

    it('darf nur der Moderator', () => {
      const s = run(roundInProgress(), 'anna', { type: 'vote', card: '5' });
      expect(errorCode(s, 'anna', { type: 'reveal' })).toBe('NOT_MODERATOR');
    });
  });

  describe('R3 Aufdecken ab einer Karte', () => {
    it('ist ohne Karte nicht möglich', () => {
      expect(errorCode(roundInProgress(), 'mod', { type: 'reveal' })).toBe('NO_VOTES');
      expect(errorCode(sessionWithTeam(), 'mod', { type: 'reveal' })).toBe('NO_ACTIVE_ROUND');
    });

    it('weist darauf hin, wenn alle Online-Teilnehmenden abgestimmt haben', () => {
      let s = run(roundInProgress(), 'anna', { type: 'vote', card: '5' });
      s = run(s, 'ben', { type: 'setOnline', participantId: 'ben', online: false });
      expect(view(s, 'mod').round?.allOnlineVoted).toBe(false);
      s = run(s, 'mod', { type: 'vote', card: '3' });
      expect(view(s, 'mod').round?.allOnlineVoted).toBe(true);
    });

    it('gibt keinen Hinweis, wenn niemand online ist', () => {
      let s = roundInProgress();
      for (const id of ['mod', 'anna', 'ben'])
        s = run(s, id, { type: 'setOnline', participantId: id, online: false });
      expect(view(s, 'mod').round?.allOnlineVoted).toBe(false);
    });
  });

  describe('R8 Karte bleibt gültig', () => {
    it('behält die Karte, wenn jemand offline geht', () => {
      let s = run(roundInProgress(), 'anna', { type: 'vote', card: '5' });
      s = run(s, 'anna', { type: 'setOnline', participantId: 'anna', online: false });
      s = run(s, 'mod', { type: 'reveal' });
      expect(s.round?.votes).toEqual({ anna: '5' });
    });
  });

  describe('Sicht ohne Runde', () => {
    it('liefert round = null und kennzeichnet den Moderator', () => {
      const v = view(sessionWithTeam(), 'mod');
      expect(v.round).toBeNull();
      expect(v.isModerator).toBe(true);
      expect(v.participants[0]?.isModerator).toBe(true);
      expect(v.cards).toContain('coffee');
    });
  });
});
