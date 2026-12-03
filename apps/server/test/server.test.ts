import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.ts';
import { InMemorySessionStore } from '../src/store.ts';
import { Client, createSession, listen } from './helpers.ts';

let app: FastifyInstance;
let base: string;
let clients: Client[];
let now: Date;
let store: InMemorySessionStore;

beforeEach(async () => {
  now = new Date('2026-11-26T10:00:00Z');
  store = new InMemorySessionStore();
  app = await buildApp({
    store,
    now: () => now,
    webDist: '/does-not-exist',
    cleanupIntervalMs: 20,
  });
  base = await listen(app);
  clients = [];
});

afterEach(async () => {
  await Promise.all(clients.map((c) => c.close()));
  await app.close();
});

async function connect(): Promise<Client> {
  const c = await Client.connect(base);
  clients.push(c);
  return c;
}

async function joinAs(sessionId: string, opts: { name?: string; token?: string }) {
  const c = await connect();
  const joined = c.next('joined');
  const snapshot = c.next('snapshot');
  c.send({ kind: 'join', sessionId, ...opts });
  const msg = await joined;
  await snapshot;
  return { client: c, ...msg };
}

describe('HTTP', () => {
  it('meldet Gesundheit', async () => {
    const res = await fetch(`http://${base}/health`);
    expect(await res.json()).toEqual({ status: 'ok' });
  });

  it('legt Sessions mit nicht erratbarer ID an', async () => {
    const { status, body } = await createSession(base);
    expect(status).toBe(201);
    expect(body.sessionId).toMatch(/^[A-Za-z0-9_-]{22}$/);
    expect(body.moderatorToken).toMatch(/^[A-Za-z0-9_-]{22}$/);
  });

  it('lehnt ungültige Anfragen ab', async () => {
    expect((await createSession(base, { name: '' })).status).toBe(400);
    expect(
      (await createSession(base, { name: 'S', moderatorName: 'Mo', deck: 'poker' })).status,
    ).toBe(400);
  });
});

describe('WebSocket', () => {
  it('verbindet den Moderator per Token und Teilnehmende per Name', async () => {
    const { body } = await createSession(base);
    const mod = await joinAs(body.sessionId, { token: body.moderatorToken });
    expect(mod.client.latestSnapshot()?.isModerator).toBe(true);

    const anna = await joinAs(body.sessionId, { name: 'Anna' });
    expect(anna.token).not.toBe(body.moderatorToken);
    expect(mod.client.latestSnapshot()?.participants.map((p) => p.name)).toEqual(['Mo', 'Anna']);
  });

  it('erkennt Teilnehmende nach einem Neuladen am Token wieder (US-2)', async () => {
    const { body } = await createSession(base);
    const anna = await joinAs(body.sessionId, { name: 'Anna' });
    await anna.client.close();
    clients = clients.filter((c) => c !== anna.client);
    const again = await joinAs(body.sessionId, { token: anna.token });
    expect(again.participantId).toBe(anna.participantId);
    expect(again.client.latestSnapshot()?.participants).toHaveLength(2);
  });

  it('meldet doppelte Namen und unbekannte Sessions', async () => {
    const { body } = await createSession(base);
    const c = await connect();
    c.send({ kind: 'join', sessionId: body.sessionId, name: 'mo' });
    expect((await c.next('error')).code).toBe('NAME_TAKEN');
    c.send({ kind: 'join', sessionId: 'gibt-es-nicht', name: 'X' });
    expect((await c.next('error')).code).toBe('SESSION_NOT_FOUND');
  });

  it('lehnt kaputte Nachrichten und Befehle vor dem Beitritt ab', async () => {
    const c = await connect();
    c.send('kein json');
    expect((await c.next('error')).code).toBe('BAD_MESSAGE');
    c.send({ kind: 'nope' });
    expect((await c.next('error')).code).toBe('BAD_MESSAGE');
    c.send({ kind: 'command', command: { type: 'reveal' } });
    expect((await c.next('error')).code).toBe('NOT_JOINED');
  });

  it('prüft Moderatoraktionen serverseitig', async () => {
    const { body } = await createSession(base);
    const anna = await joinAs(body.sessionId, { name: 'Anna' });
    anna.client.send({ kind: 'command', command: { type: 'addStory', title: 'A' } });
    expect((await anna.client.next('error')).code).toBe('NOT_MODERATOR');
  });

  it('schickt verdeckte Karten anderer nie über das Netz (Prinzip 4)', async () => {
    const { body } = await createSession(base);
    const mod = await joinAs(body.sessionId, { token: body.moderatorToken });
    const anna = await joinAs(body.sessionId, { name: 'Anna' });
    mod.client.send({ kind: 'command', command: { type: 'addStory', title: 'Login' } });
    mod.client.send({ kind: 'command', command: { type: 'startRound', storyId: 's1' } });
    await anna.client.next('snapshot', (m) => m.snapshot.round !== null);

    const before = mod.client.messages.length;
    anna.client.send({ kind: 'command', command: { type: 'vote', card: '13' } });
    await mod.client.next('snapshot', (m) => m.snapshot.round?.voteCount === 1);
    // Alles außer der Kartenliste des Decks darf den Wert nicht enthalten.
    const raw = JSON.stringify(
      mod.client.messages
        .slice(before)
        .map((m) => (m.kind === 'snapshot' ? { ...m.snapshot, cards: [] } : m)),
    );
    expect(raw).not.toContain('"13"');

    mod.client.send({ kind: 'command', command: { type: 'reveal' } });
    const revealed = await mod.client.next('snapshot', (m) => m.snapshot.round?.revealed === true);
    expect(revealed.snapshot.round?.votes).toEqual({ [anna.participantId]: '13' });
  });

  it('markiert Teilnehmende beim Trennen als offline (R8)', async () => {
    const { body } = await createSession(base);
    const mod = await joinAs(body.sessionId, { token: body.moderatorToken });
    const anna = await joinAs(body.sessionId, { name: 'Anna' });
    await anna.client.close();
    clients = clients.filter((c) => c !== anna.client);
    const snap = await mod.client.next('snapshot', (m) =>
      m.snapshot.participants.some((p) => !p.online),
    );
    expect(snap.snapshot.participants.find((p) => p.name === 'Anna')?.online).toBe(false);
  });

  it('löscht inaktive Sessions nach 24 Stunden (R11)', async () => {
    const { body } = await createSession(base);
    const mod = await joinAs(body.sessionId, { token: body.moderatorToken });
    now = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    await new Promise((r) => setTimeout(r, 60));
    expect(store.get(body.sessionId)).toBeUndefined();
    clients = clients.filter((c) => c !== mod.client);
  });
});

describe('Capability result über WebSocket', () => {
  async function revealedRound() {
    const { body } = await createSession(base);
    const mod = await joinAs(body.sessionId, { token: body.moderatorToken });
    const anna = await joinAs(body.sessionId, { name: 'Anna' });
    const cmd = (c: Client, command: object) => c.send({ kind: 'command', command });
    cmd(mod.client, { type: 'addStory', title: 'Login' });
    cmd(mod.client, { type: 'startRound', storyId: 's1' });
    await anna.client.next('snapshot', (m) => m.snapshot.round !== null);
    cmd(anna.client, { type: 'vote', card: '13' });
    await mod.client.next('snapshot', (m) => m.snapshot.round?.voteCount === 1);
    cmd(mod.client, { type: 'vote', card: '3' });
    await mod.client.next('snapshot', (m) => m.snapshot.round?.voteCount === 2);
    cmd(mod.client, { type: 'reveal' });
    await anna.client.next('snapshot', (m) => m.snapshot.round?.revealed === true);
    return { mod, anna, cmd };
  }

  it('erlaubt Teilnehmenden weder Neu schätzen noch Endwert', async () => {
    const { anna, cmd } = await revealedRound();
    cmd(anna.client, { type: 'revote' });
    expect((await anna.client.next('error')).code).toBe('NOT_MODERATOR');
    cmd(anna.client, { type: 'finalize', card: '5' });
    expect((await anna.client.next('error')).code).toBe('NOT_MODERATOR');
  });

  it('führt durch Aufdecken, Neu schätzen, Aufdecken und Endwert', async () => {
    const { mod, anna, cmd } = await revealedRound();
    expect(anna.client.latestSnapshot()?.round?.evaluation).toMatchObject({
      median: '13',
      consensus: 'none',
    });

    cmd(mod.client, { type: 'revote' });
    const again = await anna.client.next('snapshot', (m) => m.snapshot.round?.revealed === false);
    expect(again.snapshot.round).toMatchObject({ voteCount: 0, evaluation: null });

    cmd(anna.client, { type: 'vote', card: '5' });
    await mod.client.next('snapshot', (m) => m.snapshot.round?.voteCount === 1);
    cmd(mod.client, { type: 'reveal' });
    const revealed = await mod.client.next('snapshot', (m) => m.snapshot.round?.revealed === true);
    expect(revealed.snapshot.round?.evaluation?.suggestion).toBe('5');

    cmd(mod.client, { type: 'finalize', card: '5' });
    const done = await anna.client.next('snapshot', (m) => m.snapshot.round === null);
    expect(done.snapshot.stories[0]).toMatchObject({ status: 'estimated', finalValue: '5' });
  });
});

describe('Beobachter über WebSocket', () => {
  it('tritt als Beobachter bei und darf nicht schätzen', async () => {
    const { body } = await createSession(base);
    const mod = await joinAs(body.sessionId, { token: body.moderatorToken });
    mod.client.send({ kind: 'command', command: { type: 'addStory', title: 'A' } });
    mod.client.send({ kind: 'command', command: { type: 'startRound', storyId: 's1' } });
    await mod.client.next('snapshot', (m) => m.snapshot.round !== null);
    const c = await connect();
    const joined = c.next('joined');
    const snap = c.next('snapshot');
    c.send({ kind: 'join', sessionId: body.sessionId, name: 'Olga', observer: true });
    await joined;
    expect((await snap).snapshot.participants.find((p) => p.name === 'Olga')?.observer).toBe(true);
    c.send({ kind: 'command', command: { type: 'vote', card: '5' } });
    expect((await c.next('error')).code).toBe('NOT_A_VOTER');
  });
});
