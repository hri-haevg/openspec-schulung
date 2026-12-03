import type { ClientCommand, SessionSnapshot } from '@velocity-royale/domain';
import { cardLabel } from './cards.ts';
import styles from './Layout.module.css';

interface Props {
  snapshot: SessionSnapshot;
  send: (command: ClientCommand) => void;
}

/** US-5: verdeckt schätzen; US-6: aufdecken. */
export function VotingPanel({ snapshot, send }: Props) {
  const round = snapshot.round;
  if (!round) {
    return (
      <section className={styles.card} aria-labelledby="voting-heading">
        <h2 id="voting-heading">Schätzung</h2>
        <p className={styles.muted}>
          {snapshot.isModerator
            ? 'Starte eine Runde für eine Story.'
            : 'Warte, bis der Moderator eine Runde startet.'}
        </p>
      </section>
    );
  }

  const story = snapshot.stories.find((s) => s.id === round.storyId);
  const nameOf = (id: string) => snapshot.participants.find((p) => p.id === id)?.name ?? '?';

  return (
    <section className={styles.card} aria-labelledby="voting-heading">
      <h2 id="voting-heading">Schätzung: {story?.title}</h2>
      {!round.revealed && (
        <>
          <div role="group" aria-label="Karten" className={styles.cards}>
            {snapshot.cards.map((card) => (
              <button
                key={card}
                className={styles.cardButton}
                aria-pressed={round.myVote === card}
                onClick={() =>
                  send(round.myVote === card ? { type: 'retractVote' } : { type: 'vote', card })
                }
              >
                {cardLabel(card)}
              </button>
            ))}
          </div>
          <p className={styles.muted} data-testid="vote-count">
            {round.voteCount} von {snapshot.participants.length} haben abgestimmt
            {round.myVote && ` · deine Karte: ${cardLabel(round.myVote)}`}
          </p>
          {snapshot.isModerator && (
            <>
              {round.allOnlineVoted && (
                <p role="status" className={styles.success}>
                  Alle Online-Teilnehmenden haben abgestimmt.
                </p>
              )}
              <button
                className={styles.primary}
                disabled={round.voteCount === 0}
                onClick={() => send({ type: 'reveal' })}
              >
                Aufdecken
              </button>
            </>
          )}
        </>
      )}
      {round.revealed && round.votes && (
        <>
          <h3>Aufgedeckte Karten</h3>
          <ul className={styles.list} data-testid="revealed-votes">
            {Object.entries(round.votes).map(([id, card]) => (
              <li key={id}>
                {nameOf(id)}: <strong>{cardLabel(card)}</strong>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
