import { useState, type FormEvent } from 'react';
import styles from './Layout.module.css';

/** US-2: Beitreten per Link und Anzeigenamen, ohne Registrierung. */
export function JoinForm({
  onJoin,
  error,
}: {
  onJoin: (name: string) => void;
  error: string | null;
}) {
  const [name, setName] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    onJoin(name.trim());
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
