import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import fastifyStatic from '@fastify/static';
import fastifyWebsocket from '@fastify/websocket';
import { createSession, createSessionRequestSchema, LIMITS } from '@velocity-royale/domain';
import Fastify, { type FastifyInstance } from 'fastify';
import { Gateway } from './gateway.ts';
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
}

const DEFAULT_WEB_DIST = fileURLToPath(new URL('../../web/dist', import.meta.url));

export async function buildApp(options: AppOptions = {}): Promise<FastifyInstance> {
  const store = options.store ?? new InMemorySessionStore();
  const now = options.now ?? (() => new Date());
  const app = Fastify({ logger: options.logger ?? false });
  const gateway = new Gateway(store, now, app.log);

  await app.register(fastifyWebsocket, { options: { maxPayload: 16 * 1024 } });

  const version = options.version ?? process.env.APP_VERSION ?? 'dev';
  app.get('/health', async () => ({ status: 'ok', version }));

  app.post('/api/sessions', async (request, reply) => {
    const parsed = createSessionRequestSchema.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: 'BAD_REQUEST' });
    const moderatorId = randomId();
    const result = createSession({ ...parsed.data, id: randomId(), moderatorId, now: now() });
    if (!result.ok)
      return reply.code(400).send({ error: result.error.code, message: result.error.message });
    const moderatorToken = randomId();
    store.save({ session: result.value, tokens: new Map([[moderatorToken, moderatorId]]) });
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
