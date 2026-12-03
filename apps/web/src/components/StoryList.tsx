import type { ClientCommand, SessionSnapshot, Story } from '@velocity-royale/domain';
import { useState, type FormEvent } from 'react';
import styles from './Layout.module.css';

const STATUS_LABEL: Record<Story['status'], string> = {
  open: 'offen',
  estimating: 'in Schätzung',
  revealed: 'aufgedeckt',
  estimated: 'geschätzt',
};

interface Props {
  snapshot: SessionSnapshot;
  send: (command: ClientCommand) => void;
}

/** US-3: Stories anlegen, sortieren, löschen; US-4: Runde starten. */
export function StoryList({ snapshot, send }: Props) {
  const [title, setTitle] = useState('');
  const [link, setLink] = useState('');
  const ids = snapshot.stories.map((s) => s.id);

  function add(event: FormEvent) {
    event.preventDefault();
    send({ type: 'addStory', title: title.trim(), ...(link.trim() ? { link: link.trim() } : {}) });
    setTitle('');
    setLink('');
  }

  function move(index: number, delta: number) {
    const next = [...ids];
    const [item] = next.splice(index, 1);
    next.splice(index + delta, 0, item!);
    send({ type: 'reorderStories', storyIds: next });
  }

  return (
    <section className={styles.card} aria-labelledby="stories-heading">
      <h2 id="stories-heading">Stories</h2>
      {snapshot.stories.length === 0 && <p className={styles.muted}>Noch keine Stories.</p>}
      <ol className={styles.list}>
        {snapshot.stories.map((story, index) => (
          <li key={story.id} data-testid="story" className={styles.story}>
            <div>
              {story.link ? (
                <a href={story.link} target="_blank" rel="noreferrer">
                  {story.title}
                </a>
              ) : (
                story.title
              )}{' '}
              <span className={styles.badge}>{STATUS_LABEL[story.status]}</span>
              {story.finalValue && <strong> {story.finalValue}</strong>}
            </div>
            {snapshot.isModerator && (
              <div className={styles.actions}>
                {story.status === 'open' && !snapshot.round && (
                  <button onClick={() => send({ type: 'startRound', storyId: story.id })}>
                    Runde starten
                  </button>
                )}
                <button
                  aria-label={`${story.title} nach oben`}
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  ↑
                </button>
                <button
                  aria-label={`${story.title} nach unten`}
                  disabled={index === ids.length - 1}
                  onClick={() => move(index, 1)}
                >
                  ↓
                </button>
                <button
                  aria-label={`${story.title} löschen`}
                  disabled={snapshot.round?.storyId === story.id}
                  onClick={() => send({ type: 'removeStory', storyId: story.id })}
                >
                  ✕
                </button>
              </div>
            )}
          </li>
        ))}
      </ol>
      {snapshot.isModerator && (
        <form onSubmit={add} className={styles.inline}>
          <label className={styles.field}>
            Titel
            <input
              required
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label className={styles.field}>
            Link (optional)
            <input type="url" value={link} onChange={(e) => setLink(e.target.value)} />
          </label>
          <button type="submit">Story hinzufügen</button>
        </form>
      )}
    </section>
  );
}
