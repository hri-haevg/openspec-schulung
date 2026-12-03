import { useEffect, useState } from 'react';
import styles from './Layout.module.css';

const COUNTDOWN_SECONDS = 3;

/** R3 (erweitert): automatisch aufdecken nach Countdown; nur eingeblendet, solange alle abgestimmt haben. */
export function AutoReveal({ onReveal }: { onReveal: () => void }) {
  const [seconds, setSeconds] = useState(COUNTDOWN_SECONDS);
  const [cancelled, setCancelled] = useState(false);

  useEffect(() => {
    if (cancelled) return;
    if (seconds === 0) {
      onReveal();
      return;
    }
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds, cancelled, onReveal]);

  if (cancelled) return null;
  return (
    <p role="status" className={styles.success} data-testid="auto-reveal">
      Automatisches Aufdecken in {seconds} s{' '}
      <button onClick={() => setCancelled(true)}>Countdown abbrechen</button>
    </p>
  );
}
