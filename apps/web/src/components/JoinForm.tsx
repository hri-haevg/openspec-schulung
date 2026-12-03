import { useState, type FormEvent } from 'react';
import type { JoinRequest } from '../useSession.ts';
import styles from './Layout.module.css';

/** US-2: Beitreten per Link und Anzeigenamen, ohne Registrierung. */
export function JoinForm({
  onJoin,
  error,
}: {
  onJoin: (request: JoinRequest) => void;
  error: string | null;
}) {
  const [name, setName] = useState('');
  const [observer, setObserver] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    onJoin({ name: name.trim(), observer });
  }

  return (
    <main className={styles.narrow}>
      <h1>Velocity Royale</h1>
      <form className={styles.card} onSubmit={submit}>
        <h2>Session beitreten</h2>
        <label className={styles.field}>
          Dein Anzeigename
          <input
            required
            autoFocus
            maxLength={30}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className={styles.radio}>
          <input
            type="checkbox"
            checked={observer}
            onChange={(e) => setObserver(e.target.checked)}
          />
          Nur zuschauen (Beobachter, ohne Karte)
        </label>
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
        <button className={styles.primary} type="submit">
          Beitreten
        </button>
      </form>
    </main>
  );
}
