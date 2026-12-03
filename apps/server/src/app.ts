import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import fastifyStatic from '@fastify/static';
import fastifyWebsocket from '@fastify/websocket';
import { createSession, createSessionRequestSchema, LIMITS } from '@velocity-royale/domain';
import type { Writable } from 'node:stream';
import Fastify, { type FastifyInstance } from 'fastify';
import { Gateway } from './gateway.ts';
import { renderMetrics } from './metrics.ts';
import { randomId } from './ids.ts';
import { InMemorySessionStore, type SessionStore } from './store.ts';

export interface AppOptions {
  store?: SessionStore;
  now?: () => Date;
  logger?: boolean;
  webDist?: string;
  cleanupIntervalMs?: number;
  /** Laufende Version (Commit), sichtbar unter /health. */
  version?: string;
  /** Ist es gesetzt, verlangt /metrics `Authorization: Bearer <token>`. */
  metricsToken?: string;
  /** Ziel für Logs (Tests); sonst stdout, wenn `logger` aktiv ist. */
  logStream?: Writable;
}

/** Neue Sessions je IP-Adresse und Minute (Spec security). */
export const MAX_SESSIONS_PER_MINUTE = 10;

const SECURITY_HEADERS = {
  'content-security-policy':
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
} as const;

const DEFAULT_WEB_DIST = fileURLToPath(new URL('../../web/dist', import.meta.url));

export async function buildApp(options: AppOptions = {}): Promise<FastifyInstance> {
  const store = options.store ?? new InMemorySessionStore();
  const now = options.now ?? (() => new Date());
  const logging = options.logStream !== undefined || (options.logger ?? false);
  const app = Fastify({
    logger: logging
      ? {
          level: 'info',
          ...(options.logStream ? { stream: options.logStream } : {}),
          // Keine IP-Adressen in Request-Logs.
          serializers: {
            req: (req: { method: string; url: string }) => ({ method: req.method, url: req.url }),
          },
        }
      : false,
  });
  const gateway = new Gateway(store, now, app.log);

  await app.register(fastifyWebsocket, { options: { maxPayload: 16 * 1024 } });

  app.addHook('onSend', async (_request, reply) => {
    reply.headers(SECURITY_HEADERS);
  });

  const metricsToken = options.metricsToken ?? process.env.METRICS_TOKEN;
  app.get('/metrics', async (request, reply) => {
    if (metricsToken && request.headers.authorization !== `Bearer ${metricsToken}`) {
      return reply.code(401).send({ error: 'UNAUTHORIZED' });
    }
    return reply
      .type('text/plain; version=0.0.4')
      .send(renderMetrics({ sessions: store.size(), ...gateway.stats() }));
  });

  const sessionsByIp = new Map<string, number[]>();

  const version = options.version ?? process.env.APP_VERSION ?? 'dev';
  app.get('/health', async () => ({ status: 'ok', version }));

  app.post('/api/sessions', async (request, reply) => {
    const nowMs = now().getTime();
    const recent = (sessionsByIp.get(request.ip) ?? []).filter((t) => nowMs - t < 60_000);
    if (recent.length >= MAX_SESSIONS_PER_MINUTE) {
      return reply.code(429).send({ error: 'TOO_MANY_SESSIONS' });
    }
    const parsed = createSessionRequestSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: 'BAD_REQUEST' });
    const moderatorId = randomId();
    const result = createSession({ ...parsed.data, id: randomId(), moderatorId, now: now() });
    if (!result.ok)
      return reply.code(400).send({ error: result.error.code, message: result.error.message });
    const moderatorToken = randomId();
    store.save({ session: result.value, tokens: new Map([[moderatorToken, moderatorId]]) });
    sessionsByIp.set(request.ip, [...recent, nowMs]);
    app.log.info({ sessionId: result.value.id, deck: result.value.deck }, 'session created');
    return reply.code(201).send({ sessionId: result.value.id, moderatorToken });
  });

  app.get('/ws', { websocket: true }, (socket) => gateway.connect(socket));

  // R11: Sessions ohne Aktivität nach 24 Stunden löschen.
  const cleanup = setInterval(
    () => {
      const cutoff = new Date(now().getTime() - LIMITS.inactivityMs);
      for (const id of store.listInactiveSince(cutoff)) {
        store.delete(id);
        gateway.dropSession(id);
        app.log.info({ sessionId: id }, 'session expired');
      }
    },
    options.cleanupIntervalMs ?? 60 * 60 * 1000,
  );
  cleanup.unref();
  app.addHook('onClose', async () => clearInterval(cleanup));

  const webDist = options.webDist ?? DEFAULT_WEB_DIST;
  if (existsSync(webDist)) {
    await app.register(fastifyStatic, { root: webDist });
    app.setNotFoundHandler((request, reply) => {
      if (request.method === 'GET' && !request.url.startsWith('/api/'))
        return reply.sendFile('index.html');
      return reply.code(404).send({ error: 'NOT_FOUND' });
    });
  }

  return app;
}
