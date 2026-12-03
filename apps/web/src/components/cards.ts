import { COFFEE_CARD } from '@velocity-royale/domain';

/** Text für eine Karte; Werte nie nur über Farbe unterscheiden (Barrierefreiheit). */
export function cardLabel(card: string): string {
  return card === COFFEE_CARD ? '☕ Kaffee' : card;
}
