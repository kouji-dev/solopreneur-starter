import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db, schema } from 'db';

const isProd = process.env.NODE_ENV === 'production';

// BETTER_AUTH_SECRET and BETTER_AUTH_URL are read automatically from process.env.
export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: 'pg', schema }),
  emailAndPassword: { enabled: true },
  trustedOrigins: [process.env.WEB_ORIGIN ?? 'http://localhost:4200'],
  advanced: {
    defaultCookieAttributes: {
      // Cross-site cookies in prod (web + api on different subdomains) need
      // SameSite=None; Secure. Local dev over http uses Lax.
      sameSite: isProd ? 'none' : 'lax',
      secure: isProd,
    },
  },
});
