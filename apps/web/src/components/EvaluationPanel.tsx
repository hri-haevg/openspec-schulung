import type { ClientCommand, Consensus, SessionSnapshot } from '@velocity-royale/domain';
import { evaluableCards } from '@velocity-royale/domain';
import { useState } from 'react';
import { cardLabel } from './cards.ts';
import styles from './Layout.module.css';

const CONSENSUS_LABEL: Record<Consensus, string> = {
  full: 'Konsens',
  narrow: 'Knapper Konsens',
  none: 'Kein Konsens',
};

interface Props {
  snapshot: SessionSnapshot;
  send: (command: ClientCommand) => void;
}

/** US-7: Auswertung nach dem Aufdecken; US-8: neu schätzen oder Endwert festlegen. */
export function EvaluationPanel({ snapshot, send }: Props) {
  const round = snapshot.round;
  const evaluation = round?.evaluation;
  const [finalValue, setFinalValue] = useState<string | null>(null);
  if (!round?.revealed || !round.votes || !evaluation) return null;

  const nameOf = (id: string) => snapshot.participants.find((p) => p.id === id)?.name ?? '?';
  const lowIds = new Set(evaluation.outliers?.low.participantIds);
  const highIds = new Set(evaluation.outliers?.high.participantIds);
  const options = evaluableCards(snapshot.deck);
  const selected = finalValue ?? evaluation.suggestion ?? options[0]!;

  return (
    <>
      <h3>Aufgedeckte Karten</h3>
      <ul className={styles.list} data-testid="revealed-votes">
        {Object.entries(round.votes).map(([id, card]) => (
          <li key={id} className={lowIds.has(id) || highIds.has(id) ? styles.outlier : undefined}>
            {nameOf(id)}: <strong>{cardLabel(card)}</strong>
            {lowIds.has(id) && (
              <span className={styles.badge}>▼ niedrigster Wert – bitte erklären</span>
            )}
            {highIds.has(id) && (
              <span className={styles.badge}>▲ höchster Wert – bitte erklären</span>
            )}
          </li>
        ))}
      </ul>

      <h3>Auswertung</h3>
      <dl className={styles.stats} data-testid="evaluation">
        <dt>Verteilung</dt>
        <dd>
          {evaluation.distribution.map((d) => `${cardLabel(d.card)} (${d.count}×)`).join(', ')}
        </dd>
        <dt>Median</dt>
        <dd>{evaluation.median ?? '–'}</dd>
        <dt>Spanne</dt>
        <dd>{evaluation.min ? `${evaluation.min} bis ${evaluation.max}` : '–'}</dd>
        <dt>Einigkeit</dt>
        <dd>
          {evaluation.consensus
            ? CONSENSUS_LABEL[evaluation.consensus]
            : 'Keine auswertbaren Karten'}
        </dd>
        {evaluation.coffeeCount > 0 && (
          <>
            <dt>Kaffee</dt>
            <dd>{evaluation.coffeeCount}× ☕</dd>
          </>
        )}
      </dl>

      {snapshot.isModerator && (
        <div className={styles.actions}>
          <button onClick={() => send({ type: 'revote' })}>Neu schätzen</button>
          <label>
            Endwert{' '}
            <select value={selected} onChange={(e) => setFinalValue(e.target.value)}>
              {options.map((card) => (
                <option key={card} value={card}>
                  {card}
                </option>
              ))}
            </select>
          </label>
          <button
            className={styles.primary}
            onClick={() => {
              send({ type: 'finalize', card: selected });
              setFinalValue(null);
            }}
          >
            Endwert festlegen
          </button>
        </div>
      )}
    </>
  );
}
