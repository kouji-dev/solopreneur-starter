import { describe, it, expect } from 'vitest';
import { app } from '../src/app';

describe('api', () => {
  it('GET /health returns ok', async () => {
    const res = await app.request('/health');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok' });
  });

  it('GET /api/hello returns a message', async () => {
    const res = await app.request('/api/hello');
    expect(res.status).toBe(200);
    const body = (await res.json()) as { message: string };
    expect(body.message).toContain('Hono');
  });

  it('sets CORS headers on /api/*', async () => {
    const res = await app.request('/api/hello', {
      headers: { Origin: 'http://localhost:4200' },
    });
    expect(res.headers.get('access-control-allow-origin')).toBeTruthy();
  });
});
