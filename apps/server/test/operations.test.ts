import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join as joinPath } from 'node:path';
import { PassThrough } from 'node:stream';
import type { FastifyInstance } from 'fastify';
import { afterEach, describe, expect, it } from 'vitest';
import { buildApp, MAX_SESSIONS_PER_MINUTE, type AppOptions } from '../src/app.ts';
import { MAX_MESSAGES_PER_SECOND } from '../src/gateway.ts';
import { Client, createSession, listen } from './helpers.ts';

let app: FastifyInstance;
let base: string;
let clients: Client[] = [];
let now = new Date('2026-11-26T10:00:00Z');

async function start(options: AppOptions = {}) {
  now = new Date('2026-11-26T10:00:00Z');
  app = await buildApp({ now: () => now, webDist: '/does-not-exist', ...options });
  base = await listen(app);
}

async function join(sessionId: string, opts: { name?: string; token?: string }) {
  const c = await Client.connect(base);
  clients.push(c);
  const joined = c.next('joined');
  const snapshot = c.next('snapshot');
  c.send({ kind: 'join', sessionId, ...opts });
  const msg = await joined;
  await snapshot;
  return { client: c, ...msg };
}

const command = (c: Client, cmd: object) => c.send({ kind: 'command', command: cmd });

afterEach(async () => {
  await Promise.all(clients.map((c) => c.close()));
  clients = [];
  await app.close();
});

describe('Capability security', () => {
  it('verarbeitet höchstens 20 Nachrichten pro Sekunde und Verbindung', async () => {
    await start();
    const { body } = await createSession(base);
    const mod = await join(body.sessionId, { token: body.moderatorToken });
    now = new Date(now.getTime() + 1000); // neues Fenster nach dem Beitritt

    for (let i = 0; i < MAX_MESSAGES_PER_SECOND + 5; i++) {
      command(mod.client, { type: 'addStory', title: `S${i}` });
    }
    const last = await mod.client.next('snapshot', (m) => m.snapshot.stories.length === 20);
    expect(last.snapshot.stories).toHaveLength(20);
    await new Promise((r) => setTimeout(r, 50));
    const limited = mod.client.messages.filter(
      (m) => m.kind === 'error' && m.code === 'RATE_LIMITED',
    );
    expect(limited).toHaveLength(5);

    now = new Date(now.getTime() + 1000);
    command(mod.client, { type: 'addStory', title: 'danach' });
    const after = await mod.client.next('snapshot', (m) => m.snapshot.stories.length === 21);
    expect(after.snapshot.stories.at(-1)?.title).toBe('danach');
  });

  it('schließt die Verbindung bei Nachrichten über 16 KB', async () => {
    await start();
    const c = await Client.connect(base);
    const closed = c.closed();
    c.send('x'.repeat(20 * 1024));
    expect(await closed).toBe(1009);
  });

  it('legt je Adresse höchstens 10 Sessions pro Minute an', async () => {
    await start();
    for (let i = 0; i < MAX_SESSIONS_PER_MINUTE; i++) {
      expect((await createSession(base)).status).toBe(201);
    }
    expect((await createSession(base)).status).toBe(429);
    now = new Date(now.getTime() + 60_000);
    expect((await createSession(base)).status).toBe(201);
  });

  it('liefert die Oberfläche mit Sicherheits-Headern aus', async () => {
    const webDist = mkdtempSync(joinPath(tmpdir(), 'vr-web-'));
    writeFileSync(joinPath(webDist, 'index.html'), '<div id="root"></div>');
    await start({ webDist });
    const res = await fetch(`http://${base}/`);
    expect(res.headers.get('content-security-policy')).toContain("frame-ancestors 'none'");
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('referrer-policy')).toBe('no-referrer');
  });
});

describe('Capability operations', () => {
  it('meldet Sessions, Verbindungen, Online-Teilnehmende und Befehle unter /metrics', async () => {
    await start();
    const { body } = await createSession(base);
    await join(body.sessionId, { token: body.moderatorToken });
    const anna = await join(body.sessionId, { name: 'Anna' });
    command(anna.client, { type: 'reveal' });
    await anna.client.next('error');

    const text = await (await fetch(`http://${base}/metrics`)).text();
    expect(text).toContain('velocity_sessions_active 1');
    expect(text).toContain('velocity_connections_open 2');
    expect(text).toContain('velocity_participants_online 2');
    expect(text).toContain('velocity_commands_total{type="reveal",result="rejected"} 1');
  });

  it('schützt /metrics mit einem konfigurierten Token', async () => {
    await start({ metricsToken: 'geheim' });
    expect((await fetch(`http://${base}/metrics`)).status).toBe(401);
    const wrong = await fetch(`http://${base}/metrics`, {
      headers: { authorization: 'Bearer falsch' },
    });
    expect(wrong.status).toBe(401);
    const ok = await fetch(`http://${base}/metrics`, {
      headers: { authorization: 'Bearer geheim' },
    });
    expect(ok.status).toBe(200);
  });

  it('loggt fachliche Ereignisse ohne Namen, Tokens und Kartenwerte', async () => {
    const stream = new PassThrough();
    const lines: string[] = [];
    stream.on('data', (chunk: Buffer) =>
      lines.push(...chunk.toString().split('\n').filter(Boolean)),
    );
    await start({ logStream: stream });

    const { body } = await createSession(base, {
      name: 'Sprint',
      moderatorName: 'Moderatorin Xaver',
    });
    const mod = await join(body.sessionId, { token: body.moderatorToken });
    const anna = await join(body.sessionId, { name: 'Annabella Quist' });
    command(mod.client, { type: 'addStory', title: 'Login' });
    command(mod.client, { type: 'startRound', storyId: 's1' });
    await anna.client.next('snapshot', (m) => m.snapshot.round !== null);
    command(anna.client, { type: 'vote', card: '21' });
    await mod.client.next('snapshot', (m) => m.snapshot.round?.voteCount === 1);
    command(anna.client, { type: 'reveal' }); // abgelehnt → Logeintrag
    await anna.client.next('error');
    command(mod.client, { type: 'reveal' });
    await mod.client.next('snapshot', (m) => m.snapshot.round?.revealed === true);

    const log = lines.join('\n');
    expect(log).toContain('"msg":"session created"');
    expect(log).toContain('"msg":"participant joined"');
    expect(log).toContain('"msg":"command rejected"');
    expect(log).toContain(body.sessionId);
    for (const secret of [
      'Moderatorin Xaver',
      'Annabella Quist',
      body.moderatorToken,
      anna.token,
    ]) {
      expect(log).not.toContain(secret);
    }
    expect(log).not.toContain('"21"');
    expect(log).not.toMatch(/"card"/);
    expect(log).not.toMatch(/"remoteAddress"/);
  });
});
