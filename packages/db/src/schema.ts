import { pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export * from './auth-schema';

export const messages = pgTable('messages', {
  id: serial('id').primaryKey(),
  body: text('body').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
