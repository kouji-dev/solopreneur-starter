import { config } from 'dotenv';

// Load repo-root .env for local dev (cwd = apps/api at runtime). No-op in CI/prod.
config({ path: '../../.env' });
