import { Hono } from 'hono';
import { cors } from 'hono/cors';

// WEB_ORIGIN is optional; defaults to '*' for the starter. Tighten in prod.
const webOrigin = process.env.WEB_ORIGIN ?? '*';

export const app = new Hono();

app.use('/api/*', cors({ origin: webOrigin }));

app.get('/health', (c) => c.json({ status: 'ok' }));

app.get('/api/hello', (c) => c.json({ message: 'Hello from Hono 👋' }));
