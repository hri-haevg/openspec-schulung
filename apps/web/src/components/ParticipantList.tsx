import type { SessionSnapshot } from '@velocity-royale/domain';
import styles from './Layout.module.css';

export function ParticipantList({ snapshot }: { snapshot: SessionSnapshot }) {
  return (
    <section className={styles.card} aria-labelledby="participants-heading">
      <h2 id="participants-heading">Teilnehmende ({snapshot.participants.length})</h2>
      <ul className={styles.list}>
        {snapshot.participants.map((p) => (
          <li key={p.id} data-testid="participant">
            <span className={p.online ? styles.online : styles.offline} aria-hidden="true">
              ●
            </span>{' '}
            {p.name}
            {p.id === snapshot.me && ' (du)'}
            {p.isModerator && <span className={styles.badge}>Moderator</span>}
            {p.observer && <span className={styles.badge}>Beobachter</span>}
            <span className={styles.muted}>
              {' '}
              {p.online ? 'online' : 'offline'}
              {snapshot.round &&
                !snapshot.round.revealed &&
                (p.hasVoted ? ' · hat abgestimmt' : ' · wartet')}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
