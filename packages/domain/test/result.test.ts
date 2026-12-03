import { describe, expect, it } from 'vitest';
import { evaluate, view, type Session } from '../src/index.ts';
import { errorCode, roundInProgress, run, sessionWithTeam } from './fixtures.ts';

/** Auswertung für anonyme Karten: Teilnehmer p0, p1, … */
const evalOf = (cards: string[], deck: Session['deck'] = 'fibonacci') =>
  evaluate(Object.fromEntries(cards.map((card, i) => [`p${i}`, card])), deck);

/** Runde für s1 mit den Karten von Mo, Anna und Ben, aufgedeckt. */
function revealed(votes: Record<string, string>): Session {
  let s = roundInProgress();
  for (const [actor, card] of Object.entries(votes)) s = run(s, actor, { type: 'vote', card });
  return run(s, 'mod', { type: 'reveal' });
}

describe('Capability result', () => {
  describe('US-7 Auswertung nach dem Aufdecken', () => {
    it('zeigt Verteilung, Median, niedrigsten und höchsten Wert', () => {
      const e = evalOf(['5', '3', '8']);
      expect(e.distribution).toEqual([
        { card: '3', count: 1 },
        { card: '5', count: 1 },
        { card: '8', count: 1 },
      ]);
      expect([e.median, e.min, e.max]).toEqual(['5', '3', '8']);
    });

    it('ist für alle sichtbar, sobald aufgedeckt ist', () => {
      const s = revealed({ anna: '3', ben: '5', mod: '8' });
      expect(view(s, 'ben').round?.evaluation?.median).toBe('5');
    });

    it('fehlt vor dem Aufdecken', () => {
      const s = run(roundInProgress(), 'anna', { type: 'vote', card: '5' });
      expect(view(s, 'mod').round?.evaluation).toBeNull();
    });
  });

  describe('R2 Nicht auswertbare Karten', () => {
    it('bildet die Auswertung bei 3, 5, ? über 3 und 5', () => {
      const e = evalOf(['3', '5', '?']);
      expect(e.evaluableCount).toBe(2);
      expect([e.min, e.max]).toEqual(['3', '5']);
      expect(e.distribution).toContainEqual({ card: '?', count: 1 });
    });

    it('zählt Kaffee-Karten (PE-3), der Median bleibt 5', () => {
      const e = evalOf(['5', 'coffee', 'coffee']);
      expect(e.coffeeCount).toBe(2);
      expect(e.median).toBe('5');
    });
  });

  describe('R4 Median über die Kartenposition', () => {
    it('nimmt bei gerader Anzahl die höhere Mitte: 3, 5, 8, 13 → 8', () => {
      expect(evalOf(['3', '5', '8', '13']).median).toBe('8');
    });

    it('ordnet nach Position, nicht nach Eingabe: 13, 3, 5 → 5', () => {
      expect(evalOf(['13', '3', '5']).median).toBe('5');
    });

    it('funktioniert mit T-Shirt-Größen: S, M, L, XL → L', () => {
      expect(evalOf(['S', 'M', 'L', 'XL'], 'tshirt').median).toBe('L');
    });

    it('ist bei einer einzigen Karte diese Karte', () => {
      expect(evalOf(['21']).median).toBe('21');
    });
  });

  describe('R6 Konsens', () => {
    it.each([
      [['5', '5', '5'], 'full'],
      [['5', '5', '8'], 'narrow'],
      [['3', '8'], 'none'],
      [['M', 'L'], 'narrow'],
    ])('%j → %s', (cards, consensus) => {
      const deck = cards[0] === 'M' ? 'tshirt' : 'fibonacci';
      expect(evalOf(cards, deck).consensus).toBe(consensus);
    });

    it('zeigt ohne auswertbare Karte weder Median noch Konsens', () => {
      const e = evalOf(['?', 'coffee']);
      expect([e.median, e.min, e.max, e.consensus]).toEqual([null, null, null, null]);
    });
  });

  describe('R7 Ausreißer', () => {
    it('hebt bei 2, 5, 13 die Personen mit 2 und 13 hervor', () => {
      const e = evaluate({ anna: '2', ben: '5', cem: '13' }, 'fibonacci');
      expect(e.outliers).toEqual({
        low: { card: '2', participantIds: ['anna'] },
        high: { card: '13', participantIds: ['cem'] },
      });
    });

    it('nennt alle Personen mit demselben Extremwert', () => {
      const e = evaluate({ anna: '2', ben: '2', cem: '13' }, 'fibonacci');
      expect(e.outliers?.low.participantIds).toEqual(['anna', 'ben']);
    });

    it('hebt bei knappem Konsens und Konsens niemanden hervor', () => {
      expect(evalOf(['5', '5', '8']).outliers).toBeNull();
      expect(evalOf(['5', '5']).outliers).toBeNull();
    });
  });

  describe('R5 Vorschlag', () => {
    it('ist der Median', () => {
      expect(evalOf(['3', '5', '8', '13']).suggestion).toBe('8');
    });

    it('fehlt, wenn nur ? und Kaffee liegen', () => {
      expect(evalOf(['?', 'coffee']).suggestion).toBeNull();
    });
  });

  describe('US-8 und R9 Neu schätzen', () => {
    it('löscht alle Karten und setzt die Story zurück in Schätzung', () => {
      const s = run(revealed({ anna: '3', ben: '13' }), 'mod', { type: 'revote' });
      expect(s.round).toEqual({ storyId: 's1', votes: {}, revealed: false });
      expect(s.stories[0]?.status).toBe('estimating');
      expect(run(s, 'anna', { type: 'vote', card: '5' }).round?.votes).toEqual({ anna: '5' });
    });

    it('ist vor dem Aufdecken und ohne Runde nicht möglich', () => {
      expect(errorCode(roundInProgress(), 'mod', { type: 'revote' })).toBe('ROUND_NOT_REVEALED');
      expect(errorCode(sessionWithTeam(), 'mod', { type: 'revote' })).toBe('NO_ACTIVE_ROUND');
    });

    it('darf nur der Moderator', () => {
      expect(errorCode(revealed({ anna: '3' }), 'anna', { type: 'revote' })).toBe('NOT_MODERATOR');
    });
  });

  describe('US-8 Endwert festlegen', () => {
    it('macht die Story geschätzt, beendet die Runde und erlaubt die nächste', () => {
      let s = revealed({ mod: '3', anna: '5', ben: '13' });
      s = run(s, 'mod', { type: 'finalize', card: '8' });
      expect(s.stories[0]).toMatchObject({ status: 'estimated', finalValue: '8' });
      expect(s.round).toBeNull();
      s = run(s, 'mod', { type: 'startRound', storyId: 's2' });
      expect(s.round?.storyId).toBe('s2');
    });

    it.each(['?', 'coffee', 'XL', '4'])('lehnt %s als Endwert ab (PE-1)', (card) => {
      expect(errorCode(revealed({ anna: '3' }), 'mod', { type: 'finalize', card })).toBe(
        'INVALID_FINAL_VALUE',
      );
    });

    it('ist vor dem Aufdecken und ohne Runde nicht möglich', () => {
      expect(errorCode(roundInProgress(), 'mod', { type: 'finalize', card: '3' })).toBe(
        'ROUND_NOT_REVEALED',
      );
      expect(errorCode(sessionWithTeam(), 'mod', { type: 'finalize', card: '3' })).toBe(
        'NO_ACTIVE_ROUND',
      );
    });

    it('darf nur der Moderator', () => {
      expect(errorCode(revealed({ anna: '3' }), 'anna', { type: 'finalize', card: '3' })).toBe(
        'NOT_MODERATOR',
      );
    });
  });
});
