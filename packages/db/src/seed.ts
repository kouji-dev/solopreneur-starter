import './load-env';
import { db } from './client';
import { messages } from './schema';

const existing = await db.select().from(messages).limit(1);
if (existing.length === 0) {
  await db.insert(messages).values({ body: 'Hello from Postgres via Drizzle 🐘' });
  console.log('[seed] inserted demo message');
} else {
  console.log('[seed] already seeded');
}
process.exit(0);
