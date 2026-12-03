import { describe, expect, it } from 'vitest';
import { LIMITS } from '../src/index.ts';
import { errorCode, roundInProgress, run, sessionWithTeam } from './fixtures.ts';

describe('Capability stories', () => {
  it('legt Stories mit Titel und optionalem Link als offen an', () => {
    let s = run(sessionWithTeam(), 'mod', { type: 'addStory', title: ' Login ' });
    s = run(s, 'mod', { type: 'addStory', title: 'Export', link: 'https://example.com/1' });
    expect(s.stories).toEqual([
      { id: 's1', title: 'Login', status: 'open' },
      { id: 's2', title: 'Export', link: 'https://example.com/1', status: 'open' },
    ]);
  });

  it('vergibt nach dem Löschen keine ID doppelt', () => {
    let s = run(sessionWithTeam(), 'mod', { type: 'addStory', title: 'A' });
    s = run(s, 'mod', { type: 'addStory', title: 'B' });
    s = run(s, 'mod', { type: 'removeStory', storyId: 's1' });
    s = run(s, 'mod', { type: 'addStory', title: 'C' });
    expect(s.stories.map((x) => x.id)).toEqual(['s2', 's3']);
  });

  it('erlaubt nur dem Moderator, Stories zu verwalten', () => {
    expect(errorCode(sessionWithTeam(), 'anna', { type: 'addStory', title: 'A' })).toBe(
      'NOT_MODERATOR',
    );
  });

  it('begrenzt die Anzahl der Stories', () => {
    let s = sessionWithTeam();
    for (let i = 0; i < LIMITS.storiesPerSession; i++)
      s = run(s, 'mod', { type: 'addStory', title: `S${i}` });
    expect(errorCode(s, 'mod', { type: 'addStory', title: 'zu viel' })).toBe('STORY_LIMIT_REACHED');
  });

  it('löscht Stories, aber nicht die in der laufenden Runde', () => {
    const s = roundInProgress();
    expect(errorCode(s, 'mod', { type: 'removeStory', storyId: 's1' })).toBe('STORY_LOCKED');
    expect(errorCode(s, 'mod', { type: 'removeStory', storyId: 'nope' })).toBe('STORY_NOT_FOUND');
    expect(run(s, 'mod', { type: 'removeStory', storyId: 's2' }).stories.map((x) => x.id)).toEqual([
      's1',
    ]);
  });

  it('sortiert Stories um', () => {
    const s = run(roundInProgress(), 'mod', { type: 'reorderStories', storyIds: ['s2', 's1'] });
    expect(s.stories.map((x) => x.id)).toEqual(['s2', 's1']);
  });

  it.each([[['s1']], [['s1', 's1']], [['s1', 'x']], [['s1', 's2', 's3']]])(
    'lehnt die unvollständige Reihenfolge %j ab',
    (storyIds) => {
      expect(errorCode(roundInProgress(), 'mod', { type: 'reorderStories', storyIds })).toBe(
        'INVALID_ORDER',
      );
    },
  );
});
