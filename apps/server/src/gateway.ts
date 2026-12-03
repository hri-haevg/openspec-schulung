import {
  apply,
  clientMessageSchema,
  view,
  type Command,
  type DomainError,
  type ParticipantId,
} from '@velocity-royale/domain';
import type { FastifyBaseLogger } from 'fastify';
import type { WebSocket } from 'ws';
import { randomId } from './ids.ts';
import type { SessionStore } from './store.ts';

/** Nachrichten vom Server an den Browser. */
export type ServerMessage =
  | { kind: 'joined'; sessionId: string; participantId: ParticipantId; token: string }
  | { kind: 'snapshot'; snapshot: ReturnType<typeof view> }
  | {
      kind: 'error';
      code:
        DomainError['code'] | 'BAD_MESSAGE' | 'SESSION_NOT_FOUND' | 'NOT_JOINED' | 'RATE_LIMITED';
      message: string;
    };

interface Connection {
  socket: WebSocket;
  sessionId?: string;
  participantId?: ParticipantId;
  /** Rate Limit: Beginn des aktuellen Ein-Sekunden-Fensters und Anzahl Nachrichten darin. */
  windowStart: number;
  messagesInWindow: number;
}

/** Höchstens so viele Nachrichten pro Sekunde und Verbindung (Spec security). */
export const MAX_MESSAGES_PER_SECOND = 20;

export interface GatewayStats {
  connections: number;
  participantsOnline: number;
  /** Verarbeitete Befehle je Typ und Ergebnis. */
  commands: { type: string; result: 'accepted' | 'rejected'; count: number }[];
}

/**
 * Gateway: prüft Nachrichten und Identität, reicht Befehle an den Domänenkern
 * und verteilt danach je Browser einen zugeschnittenen Snapshot.
 */
export class Gateway {
  private readonly connections = new Set<Connection>();
  private readonly commandCounts = new Map<string, number>();
  private readonly store: SessionStore;
  private readonly now: () => Date;
  private readonly log: FastifyBaseLogger;

  constructor(store: SessionStore, now: () => Date, log: FastifyBaseLogger) {
    this.store = store;
    this.now = now;
    this.log = log;
  }

  connect(socket: WebSocket): void {
    const conn: Connection = { socket, windowStart: 0, messagesInWindow: 0 };
    this.connections.add(conn);
    socket.on('message', (data) => this.onMessage(conn, data.toString()));
    socket.on('close', () => this.onClose(conn));
  }

  /** Schließt alle Verbindungen einer gelöschten Session. */
  dropSession(sessionId: string): void {
    for (const conn of this.connections) {
      if (conn.sessionId === sessionId) conn.socket.close(4404, 'session expired');
    }
  }

  /** Kennzahlen für /metrics; enthält keine personenbezogenen Daten. */
  stats(): GatewayStats {
    const online = new Set<string>();
    for (const c of this.connections) {
      if (c.sessionId && c.participantId) online.add(`${c.sessionId}/${c.participantId}`);
    }
    return {
      connections: this.connections.size,
      participantsOnline: online.size,
      commands: [...this.commandCounts].map(([key, count]) => {
        const [type, result] = key.split('|') as [string, 'accepted' | 'rejected'];
        return { type, result, count };
      }),
    };
  }

  private isRateLimited(conn: Connection): boolean {
    const now = this.now().getTime();
    if (now - conn.windowStart >= 1000) {
      conn.windowStart = now;
      conn.messagesInWindow = 0;
    }
    conn.messagesInWindow += 1;
    return conn.messagesInWindow > MAX_MESSAGES_PER_SECOND;
  }

  private count(type: string, result: 'accepted' | 'rejected'): void {
    const key = `${type}|${result}`;
    this.commandCounts.set(key, (this.commandCounts.get(key) ?? 0) + 1);
  }

  private onMessage(conn: Connection, raw: string): void {
    if (this.isRateLimited(conn)) {
      return send(conn, {
        kind: 'error',
        code: 'RATE_LIMITED',
        message: 'Zu viele Nachrichten – bitte kurz warten.',
      });
    }
    let json: unknown;
    try {
      json = JSON.parse(raw);
    } catch {
      return send(conn, { kind: 'error', code: 'BAD_MESSAGE', message: 'Ungültiges JSON.' });
    }
    const parsed = clientMessageSchema.safeParse(json);
    if (!parsed.success) {
      return send(conn, { kind: 'error', code: 'BAD_MESSAGE', message: 'Ungültige Nachricht.' });
    }
    const msg = parsed.data;
    if (msg.kind === 'join') return this.join(conn, msg.sessionId, msg.name, msg.token);
    if (!conn.sessionId || !conn.participantId) {
      return send(conn, { kind: 'error', code: 'NOT_JOINED', message: 'Bitte zuerst beitreten.' });
    }
    this.execute(conn, conn.sessionId, msg.command, conn.participantId);
  }

  private join(conn: Connection, sessionId: string, name?: string, token?: string): void {
    const record = this.store.get(sessionId);
    if (!record) {
      return send(conn, {
        kind: 'error',
        code: 'SESSION_NOT_FOUND',
        message: 'Diese Session gibt es nicht (mehr).',
      });
    }
    let participantId = token ? record.tokens.get(token) : undefined;
    let sessionToken = token ?? '';
    if (!participantId) {
      participantId = randomId();
      sessionToken = randomId();
      const joined = this.execute(
        conn,
        sessionId,
        { type: 'join', participantId, name: name ?? '' },
        participantId,
      );
      if (!joined) return;
      this.store.get(sessionId)?.tokens.set(sessionToken, participantId);
    }
    conn.sessionId = sessionId;
    conn.participantId = participantId;
    send(conn, { kind: 'joined', sessionId, participantId, token: sessionToken });
    this.execute(
      conn,
      sessionId,
      { type: 'setOnline', participantId, online: true },
      participantId,
    );
  }

  private onClose(conn: Connection): void {
    this.connections.delete(conn);
    const { sessionId, participantId } = conn;
    if (!sessionId || !participantId) return;
    const stillConnected = [...this.connections].some(
      (c) => c.sessionId === sessionId && c.participantId === participantId,
    );
    if (!stillConnected && this.store.get(sessionId)) {
      this.execute(
        conn,
        sessionId,
        { type: 'setOnline', participantId, online: false },
        participantId,
      );
    }
  }

  private execute(
    conn: Connection,
    sessionId: string,
    cmd: Command,
    actor: ParticipantId,
  ): boolean {
    const record = this.store.get(sessionId);
    if (!record) {
      send(conn, {
        kind: 'error',
        code: 'SESSION_NOT_FOUND',
        message: 'Diese Session gibt es nicht (mehr).',
      });
      return false;
    }
    const result = apply(record.session, cmd, actor, this.now());
    if (!result.ok) {
      this.count(cmd.type, 'rejected');
      // Nur IDs und Codes loggen – keine Namen, Tokens oder Kartenwerte (Spec operations).
      this.log.info(
        { sessionId, participantId: actor, command: cmd.type, code: result.error.code },
        'command rejected',
      );
      send(conn, { kind: 'error', code: result.error.code, message: result.error.message });
      return false;
    }
    this.count(cmd.type, 'accepted');
    if (cmd.type === 'join')
      this.log.info({ sessionId, participantId: actor }, 'participant joined');
    this.store.save({ ...record, session: result.value });
    this.broadcast(sessionId);
    return true;
  }

  private broadcast(sessionId: string): void {
    const record = this.store.get(sessionId);
    if (!record) return;
    for (const conn of this.connections) {
      if (conn.sessionId === sessionId && conn.participantId) {
        send(conn, { kind: 'snapshot', snapshot: view(record.session, conn.participantId) });
      }
    }
  }
}

function send(conn: Connection, msg: ServerMessage): void {
  if (conn.socket.readyState === conn.socket.OPEN) conn.socket.send(JSON.stringify(msg));
}
