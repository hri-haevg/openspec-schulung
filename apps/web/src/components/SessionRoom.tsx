import { useState } from 'react';
import { sessionUrl } from '../routing.ts';
import { useSession, type JoinRequest } from '../useSession.ts';
import { JoinForm } from './JoinForm.tsx';
import styles from './Layout.module.css';
import { ParticipantList } from './ParticipantList.tsx';
import { StoryList } from './StoryList.tsx';
import { VotingPanel } from './VotingPanel.tsx';

export function SessionRoom({ sessionId }: { sessionId: string }) {
  const [joinRequest, setJoinRequest] = useState<JoinRequest | null>(null);
  const { snapshot, error, state, needsName, send } = useSession(sessionId, joinRequest);

  if (state === 'gone') {
    return (
      <main className={styles.narrow}>
        <h1>Session nicht gefunden</h1>
        <p>
          Diese Session gibt es nicht (mehr). Sessions werden nach 24 Stunden ohne Aktivität
          gelöscht.
        </p>
        <a href="/">Neue Session anlegen</a>
      </main>
    );
  }

  if (needsName && !snapshot) {
    return <JoinForm onJoin={setJoinRequest} error={error?.message ?? null} />;
  }

  if (!snapshot) {
    return <main className={styles.narrow}>Verbinde …</main>;
  }

  return (
    <main className={styles.room}>
      <header className={styles.header}>
        <div>
          <h1>{snapshot.name}</h1>
          <p className={styles.muted}>
            Einladungslink: <code data-testid="invite-link">{sessionUrl(sessionId)}</code>
          </p>
        </div>
        {state !== 'open' && (
          <p role="status" className={styles.warning}>
            Verbindung unterbrochen – verbinde neu …
          </p>
        )}
      </header>
      {error && (
        <p role="alert" className={styles.error}>
          {error.message}
        </p>
      )}
      <div className={styles.columns}>
        <ParticipantList snapshot={snapshot} />
        <VotingPanel snapshot={snapshot} send={send} />
        <StoryList snapshot={snapshot} send={send} />
      </div>
    </main>
  );
}
