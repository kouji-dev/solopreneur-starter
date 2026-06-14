import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { db, client } from 'db';
import { messages } from 'db/schema';
import { auth } from './auth';

const webOrigin = process.env.WEB_ORIGIN ?? 'http://localhost:4200';

type Variables = {
  user: typeof auth.$Infer.Session.user | null;
  session: typeof auth.$Infer.Session.session | null;
};

export const app = new Hono<{ Variables: Variables }>();

// CORS must be registered before routes; credentials require a concrete origin.
app.use(
  '/api/*',
  cors({
    origin: webOrigin,
    credentials: true,
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    allowHeaders: ['Content-Type'],
  }),
);

// Better Auth handles all /api/auth/* requests. Only POST/GET are needed for
// email+password; cross-site CORS preflight (OPTIONS) is answered by the cors()
// middleware above before it ever reaches this handler.
app.on(['POST', 'GET'], '/api/auth/*', (c) => auth.handler(c.req.raw));

// Populate user/session on context for the API routes below.
app.use('/api/*', async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  c.set('user', session?.user ?? null);
  c.set('session', session?.session ?? null);
  await next();
});

// Health is outside /api/* so it never runs auth/session work. DB check is
// best-effort: a down DB yields db:'down' but still 200, so boot never wedges.
app.get('/health', async (c) => {
  let dbStatus: 'ok' | 'down' = 'ok';
  try {
    await client`select 1`;
  } catch {
    dbStatus = 'down';
  }
  return c.json({ status: 'ok', db: dbStatus });
});

app.get('/api/hello', (c) => c.json({ message: 'Hello from Hono 👋' }));

// Protected: requires a session.
app.get('/api/messages', async (c) => {
  if (!c.get('user')) return c.json({ error: 'unauthorized' }, 401);
  const rows = await db.select().from(messages);
  return c.json(rows);
});
