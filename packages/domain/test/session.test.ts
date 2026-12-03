import { describe, expect, it } from 'vitest';
import { apply, createSession, isExpired, LIMITS } from '../src/index.ts';
import { errorCode, NOW, run, sessionWithTeam, unwrap } from './fixtures.ts';

describe('Capability session', () => {
  describe('US-1 Session anlegen', () => {
    it('macht den Ersteller zum Moderator (R10)', () => {
      const s = unwrap(
        createSession({
          id: 'x',
          name: ' Sprint 42 ',
          deck: 'tshirt',
          moderatorId: 'm',
          moderatorName: ' Mo ',
          now: NOW,
        }),
      );
      expect(s.moderatorId).toBe('m');
      expect(s.name).toBe('Sprint 42');
      expect(s.deck).toBe('tshirt');
      expect(s.participants).toEqual([{ id: 'm', name: 'Mo', online: false, observer: false }]);
      expect(s.lastActivity).toBe(NOW.toISOString());
    });

    it('lehnt einen leeren Moderatornamen ab', () => {
      const r = createSession({
        id: 'x',
        name: 'S',
        deck: 'fibonacci',
        moderatorId: 'm',
        moderatorName: '  ',
        now: NOW,
      });
      expect(r.ok).toBe(false);
    });
  });

  describe('US-2 Session beitreten', () => {
    it('nimmt Teilnehmende mit gültigem Namen auf und markiert sie online', () => {
      const s = sessionWithTeam();
      expect(s.participants.map((p) => [p.name, p.online])).toEqual([
        ['Mo', true],
        ['Anna', true],
        ['Ben', true],
      ]);
    });

    it.each([
      ['', 'NAME_INVALID'],
      ['x'.repeat(31), 'NAME_INVALID'],
      ['anna', 'NAME_TAKEN'],
      ['  ANNA ', 'NAME_TAKEN'],
    ])('lehnt den Namen "%s" ab (%s)', (name, code) => {
      expect(
        errorCode(sessionWithTeam(), 'neu', { type: 'join', participantId: 'neu', name }),
      ).toBe(code);
    });

    it('akzeptiert genau 30 Zeichen', () => {
      const s = run(sessionWithTeam(), 'neu', {
        type: 'join',
        participantId: 'neu',
        name: 'x'.repeat(30),
      });
      expect(s.participants).toHaveLength(4);
    });

    it('nimmt höchstens 20 Teilnehmende auf', () => {
      let s = sessionWithTeam();
      for (let i = s.participants.length; i < LIMITS.participantsPerSession; i++) {
        s = run(s, `p${i}`, { type: 'join', participantId: `p${i}`, name: `P${i}` });
      }
      expect(
        errorCode(s, 'zu-viel', { type: 'join', participantId: 'zu-viel', name: 'Zu viel' }),
      ).toBe('SESSION_FULL');
    });

    it('lehnt Befehle von Unbekannten ab', () => {
      expect(errorCode(sessionWithTeam(), 'fremd', { type: 'retractVote' })).toBe(
        'NOT_A_PARTICIPANT',
      );
    });
  });

  describe('R8 Offline', () => {
    it('markiert Teilnehmende als offline, ohne sie zu entfernen', () => {
      const s = run(sessionWithTeam(), 'anna', {
        type: 'setOnline',
        participantId: 'anna',
        online: false,
      });
      expect(s.participants.find((p) => p.id === 'anna')).toMatchObject({ online: false });
      expect(s.participants).toHaveLength(3);
    });
  });

  describe('R11 Inaktivität', () => {
    it('aktualisiert die letzte Aktivität bei jedem Befehl', () => {
      const later = new Date(NOW.getTime() + 1000);
      const r = unwrap(apply(sessionWithTeam(), { type: 'addStory', title: 'A' }, 'mod', later));
      expect(r.lastActivity).toBe(later.toISOString());
    });

    it('gilt nach genau 24 Stunden als abgelaufen, vorher nicht', () => {
      const s = sessionWithTeam();
      expect(isExpired(s, new Date(NOW.getTime() + LIMITS.inactivityMs - 1))).toBe(false);
      expect(isExpired(s, new Date(NOW.getTime() + LIMITS.inactivityMs))).toBe(true);
    });
  });
});
