# solopreneur-starter

pnpm monorepo template: a **Hono** API + an **Angular** SPA, auto-deployed to
**Render** only when CI passes. All infra is declared in `render.yaml`.

## Layout

- `apps/api` — Hono on `@hono/node-server` → Render **Web Service**
- `apps/web` — Angular 22 SPA → Render **Static Site**

## Requirements

- **Node 22** — must be ≥ 22.22.3 (Angular 22 CLI minimum). `nvm use` picks up `.nvmrc`.
- **pnpm** — pinned via the `packageManager` field; run `corepack enable` to activate.

## Develop

```bash
pnpm install
pnpm dev          # api on :3000, web on :4200 (parallel)
pnpm test         # api unit tests (vitest)
pnpm test:e2e     # playwright e2e (boots api + web, asserts wiring)
pnpm build        # build both apps
```

The web app reads its API base URL from `apps/web/src/environments/environment.ts`,
which `apps/web/scripts/set-env.mjs` regenerates on every build: `http://localhost:3000`
locally, and `https://<api-host>` on Render (injected via `API_URL`).

## Deploy setup

**Once per Render account:** install the **Render GitHub App** and grant it access
to your repos.

**Once per repo:**

1. Set the deploy secret. Private repos on GitHub Free can't read org-level
   secrets, so it's set per-repo (same name everywhere, so the workflow is
   identical):
   ```bash
   gh secret set RENDER_API_KEY --repo kouji-dev/solopreneur-starter --body "$RENDER_API_KEY"
   ```
2. In Render: **New → Blueprint → pick the repo**. Render reads `render.yaml` and
   creates `hono-api` + `angular-web`, linked to the repo. The web build gets the
   API host automatically via the `API_URL` `fromService` reference — no manual
   URL anywhere.

## How deploy works

Push to `main` → CI runs (lint → build → vitest → playwright). On green, the
deploy job discovers this repo's Render services by matching the repo URL,
triggers them via the Render API, and **polls until `live`** — the workflow goes
red if a Render build fails. `autoDeploy: false` in `render.yaml` keeps Render
from deploying outside the CI gate, so the only path to production is green CI.

## Design docs

- Spec: `docs/superpowers/specs/2026-06-12-monorepo-render-design.md`
- Plan: `docs/superpowers/plans/2026-06-12-monorepo-render.md`
