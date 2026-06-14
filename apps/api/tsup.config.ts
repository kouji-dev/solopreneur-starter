import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  target: 'node22',
  clean: true,
  // Bundle the workspace `db` package (TS source) into the output. Its runtime
  // deps (drizzle-orm, postgres, better-auth, hono) stay external and resolve
  // from apps/api/node_modules at runtime.
  noExternal: ['db'],
});
