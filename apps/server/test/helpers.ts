import type { AddressInfo } from 'node:net';
import type { FastifyInstance } from 'fastify';
import WebSocket from 'ws';
import type { ServerMessage } from '../src/gateway.ts';

export async function listen(app: FastifyInstance): Promise<string> {
  await app.listen({ port: 0, host: '127.0.0.1' });
  const { port } = app.server.address() as AddressInfo;
  return `127.0.0.1:${port}`;
}

export async function createSession(
  base: string,
  body: object = { name: 'Refinement', moderatorName: 'Mo' },
) {
  const res = await fetch(`http://${base}/api/sessions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  return {
    status: res.status,
    body: (await res.json()) as { sessionId: string; moderatorToken: string },
  };
}

/** Testclient, der alle Nachrichten mitschreibt. */
export class Client {
  readonly messages: ServerMessage[] = [];
  private readonly ws: WebSocket;
  private waiters: Array<() => void> = [];

  private constructor(ws: WebSocket) {
    this.ws = ws;
    ws.on('message', (data) => {
      this.messages.push(JSON.parse(data.toString()) as ServerMessage);
      this.waiters.forEach((w) => w());
    });
  }

  static async connect(base: string): Promise<Client> {
    const ws = new WebSocket(`ws://${base}/ws`);
    await new Promise((resolve, reject) => ws.once('open', resolve).once('error', reject));
    return new Client(ws);
  }

  send(msg: unknown): void {
    this.ws.send(typeof msg === 'string' ? msg : JSON.stringify(msg));
  }

  /** Wartet auf die erste neue Nachricht, die das Prädikat erfüllt. */
  async next<K extends ServerMessage['kind']>(
    kind: K,
    predicate: (m: Extract<ServerMessage, { kind: K }>) => boolean = () => true,
  ): Promise<Extract<ServerMessage, { kind: K }>> {
    const start = this.messages.length;
    const find = () =>
      this.messages
        .slice(start)
        .find(
          (m): m is Extract<ServerMessage, { kind: K }> => m.kind === kind && predicate(m as never),
        );
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`Timeout beim Warten auf ${kind}`)), 2000);
      const check = () => {
        const hit = find();
        if (hit) {
          clearTimeout(timer);
          this.waiters = this.waiters.filter((w) => w !== check);
          resolve(hit);
        }
      };
      this.waiters.push(check);
    });
  }

  latestSnapshot() {
    const snaps = this.messages.filter((m) => m.kind === 'snapshot');
    return snaps.at(-1)?.snapshot;
  }

  /** Wartet, bis der Server die Verbindung schließt, und liefert den Close-Code. */
  closed(): Promise<number> {
    if (this.ws.readyState === WebSocket.CLOSED) return Promise.resolve(1006);
    return new Promise((resolve) => this.ws.once('close', (code) => resolve(code)));
  }

  close(): Promise<void> {
    if (this.ws.readyState === WebSocket.CLOSED) return Promise.resolve();
    return new Promise((resolve) => {
      this.ws.once('close', () => resolve());
      this.ws.close();
    });
  }
}
