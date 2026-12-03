import { DECK_TYPES, type DeckType } from '@velocity-royale/domain';
import { useState, type FormEvent } from 'react';
import { saveToken } from '../routing.ts';
import styles from './Layout.module.css';

const DECK_LABELS: Record<DeckType, string> = {
  fibonacci: 'Fibonacci (0, 1, 2, 3, 5, 8, 13, 21)',
  tshirt: 'T-Shirt-Größen (XS bis XL)',
};

/** US-1: Session mit Namen und Kartensatz anlegen. */
export function CreateSession() {
  const [name, setName] = useState('');
  const [moderatorName, setModeratorName] = useState('');
  const [deck, setDeck] = useState<DeckType>('fibonacci');
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const res = await fetch('/api/sessions', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name, deck, moderatorName }),
    });
    if (!res.ok) {
      setError('Die Session konnte nicht angelegt werden. Bitte Eingaben prüfen.');
      return;
    }
    const { sessionId, moderatorToken } = (await res.json()) as {
      sessionId: string;
      moderatorToken: string;
    };
    saveToken(sessionId, moderatorToken);
    window.location.assign(`/s/${sessionId}`);
  }

  return (
    <main className={styles.narrow}>
      <h1>Velocity Royale</h1>
      <p className={styles.muted}>
        Planning Poker im Browser: verdeckt schätzen, gemeinsam aufdecken.
      </p>
      <form className={styles.card} onSubmit={submit}>
        <h2>Neue Session</h2>
        <label className={styles.field}>
          Name der Session
          <input required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className={styles.field}>
          Dein Anzeigename
          <input
            required
            maxLength={30}
            value={moderatorName}
            onChange={(e) => setModeratorName(e.target.value)}
          />
        </label>
        <fieldset className={styles.field}>
          <legend>Kartensatz</legend>
          {DECK_TYPES.map((d) => (
            <label key={d} className={styles.radio}>
              <input
                type="radio"
                name="deck"
                value={d}
                checked={deck === d}
                onChange={() => setDeck(d)}
              />
              {DECK_LABELS[d]}
            </label>
          ))}
        </fieldset>
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
        <button className={styles.primary} type="submit">
          Session anlegen
        </button>
      </form>
    </main>
  );
}
