/** Kartensätze nach Regel R1. */
export const DECK_TYPES = ['fibonacci', 'tshirt'] as const;
export type DeckType = (typeof DECK_TYPES)[number];

export const QUESTION_CARD = '?';
export const COFFEE_CARD = 'coffee';

export const DECKS: Record<DeckType, readonly string[]> = {
  fibonacci: ['0', '1', '2', '3', '5', '8', '13', '21', QUESTION_CARD, COFFEE_CARD],
  tshirt: ['XS', 'S', 'M', 'L', 'XL', QUESTION_CARD, COFFEE_CARD],
};

export const DEFAULT_DECK: DeckType = 'fibonacci';

export function isCardInDeck(deck: DeckType, card: string): boolean {
  return DECKS[deck].includes(card);
}
