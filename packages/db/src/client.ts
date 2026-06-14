import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// `prepare: false` is required for the Supabase Supavisor transaction pooler.
// postgres-js connects lazily, so importing this does not require a live DB.
const client = postgres(process.env.DATABASE_URL ?? '', { prepare: false });

export const db = drizzle(client, { schema });
export { client };
