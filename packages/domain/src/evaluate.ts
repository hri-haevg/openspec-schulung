import { COFFEE_CARD, DECKS, QUESTION_CARD, type DeckType } from './deck.ts';
import type { Card, ParticipantId } from './model.ts';

/** Konsens-Stufen nach R6. */
export type Consensus = 'full' | 'narrow' | 'none';

export interface Outlier {
  card: Card;
  participantIds: ParticipantId[];
}

export interface Evaluation {
  /** Anzahl je Karte in der Reihenfolge des Kartensatzes, nur Karten mit Stimmen (inkl. „?“ und Kaffee). */
  distribution: { card: Card; count: number }[];
  /** Anzahl auswertbarer Karten (ohne „?“ und Kaffee, R2). */
  evaluableCount: number;
  /** Anzahl der Kaffee-Karten (PE-3). */
  coffeeCount: number;
  median: Card | null;
  min: Card | null;
  max: Card | null;
  consensus: Consensus | null;
  /** Ausreißer nur ohne Konsens (R7). */
  outliers: { low: Outlier; high: Outlier } | null;
  /** Vorschlag für den Endwert = Median (R5). */
  suggestion: Card | null;
}

/** Karten, die in die Auswertung einfließen (R2), in der Reihenfolge des Satzes. */
export function evaluableCards(deck: DeckType): readonly Card[] {
  return DECKS[deck].filter((card) => card !== QUESTION_CARD && card !== COFFEE_CARD);
}

/** Auswertung einer aufgedeckten Runde nach R2 und R4 bis R7. */
export function evaluate(votes: Record<ParticipantId, Card>, deck: DeckType): Evaluation {
  const cards = DECKS[deck];
  const ranked = evaluableCards(deck);
  const entries = Object.entries(votes);

  const distribution = cards
    .map((card) => ({ card, count: entries.filter(([, c]) => c === card).length }))
    .filter((d) => d.count > 0);
  const coffeeCount = entries.filter(([, c]) => c === COFFEE_CARD).length;

  // Positionen der auswertbaren Karten im Satz, aufsteigend (R4).
  const positions = entries
    .map(([, card]) => ranked.indexOf(card))
    .filter((index) => index >= 0)
    .sort((a, b) => a - b);

  if (positions.length === 0) {
    return {
      distribution,
      evaluableCount: 0,
      coffeeCount,
      median: null,
      min: null,
      max: null,
      consensus: null,
      outliers: null,
      suggestion: null,
    };
  }

  const low = positions[0]!;
  const high = positions[positions.length - 1]!;
  // Bei gerader Anzahl die höhere der beiden mittleren Karten (R4).
  const median = ranked[positions[Math.floor(positions.length / 2)]!]!;
  const consensus: Consensus = low === high ? 'full' : high - low === 1 ? 'narrow' : 'none';

  const holders = (card: Card) =>
    entries.filter(([, c]) => c === card).map(([participantId]) => participantId);

  return {
    distribution,
    evaluableCount: positions.length,
    coffeeCount,
    median,
    min: ranked[low]!,
    max: ranked[high]!,
    consensus,
    outliers:
      consensus === 'none'
        ? {
            low: { card: ranked[low]!, participantIds: holders(ranked[low]!) },
            high: { card: ranked[high]!, participantIds: holders(ranked[high]!) },
          }
        : null,
    suggestion: median,
  };
}
