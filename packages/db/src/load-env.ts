import { config } from 'dotenv';

// Load the repo-root .env for local dev. Resolves relative to the package cwd
// (pnpm runs scripts with cwd = the package dir, two levels under the root).
// In CI/prod the file is absent and dotenv silently no-ops — env is injected directly.
config({ path: '../../.env' });
