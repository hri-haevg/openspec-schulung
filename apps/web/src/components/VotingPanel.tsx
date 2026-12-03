import type { ClientCommand, SessionSnapshot } from '@velocity-royale/domain';
import { useCallback } from 'react';
import { cardLabel } from './cards.ts';
import { AutoReveal } from './AutoReveal.tsx';
import { EvaluationPanel } from './EvaluationPanel.tsx';
import styles from './Layout.module.css';

interface Props {
  snapshot: SessionSnapshot;
  send: (command: ClientCommand) => void;
}

/** US-5: verdeckt schätzen; US-6: aufdecken; danach Auswertung (US-7, US-8). */
export function VotingPanel({ snapshot, send }: Props) {
  const round = snapshot.round;
  const reveal = useCallback(() => send({ type: 'reveal' }), [send]);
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
                <>
                  <p role="status" className={styles.success}>
                    Alle Online-Teilnehmenden haben abgestimmt.
                  </p>
                  <AutoReveal onReveal={reveal} />
                </>
              )}
              <button className={styles.primary} disabled={round.voteCount === 0} onClick={reveal}>
                Aufdecken
              </button>
            </>
          )}
        </>
      )}
      {round.revealed && <EvaluationPanel snapshot={snapshot} send={send} />}
    </section>
  );
}
