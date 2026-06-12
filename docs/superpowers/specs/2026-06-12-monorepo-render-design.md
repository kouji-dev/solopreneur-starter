# Monorepo: pnpm + Hono + Angular with CI-gated Render deploy

**Date:** 2026-06-12
**Status:** Approved (design)

## Goal

A reusable template monorepo: a Hono API and an Angular SPA managed with pnpm
workspaces, deployed to Render. Pushing to `main` runs CI; on green CI the
workflow triggers Render deploys via the Render API and waits for them to go
live. Designed so new repos from this template need **zero GitHub
reconfiguration** — the only Actions secret (`RENDER_API_KEY`) is a global org
secret on `koujiDev`.

## Decisions (locked)

| Decision | Choice |
|---|---|
| Deploy trigger | CI-gated: GitHub Actions CI must pass, then deploy |
| Deploy mechanism | Render **API** (not deploy hooks) using global `RENDER_API_KEY` |
| Service discovery | Auto: match Render services by this repo's URL — no per-repo IDs |
| Deploy gating | Poll Render until `live`; workflow goes red on `build_failed` |
| Angular hosting | Render **Static Site** (SPA, served from CDN) |
| API hosting | Render **Web Service** (Node runtime) |
| Infra as code | `render.yaml` Blueprint, committed to repo (single source of truth) |
| Repo visibility | Private |
| Render ↔ GitHub link | Render GitHub App installed once on the `kouji-dev` account (all repos) |
| `RENDER_API_KEY` scope | **Per-repo** GitHub secret (org secrets don't reach private repos on GitHub Free) |
| Per-repo provisioning | Blueprint connect once in Render (~3 clicks), then push-to-deploy |
| Monorepo layout | Two apps only: `apps/api`, `apps/web` (no `packages/` yet) |
| Node | 22 LTS | 
| Package manager | pnpm (pinned via `packageManager` + corepack) |

## Repo structure

```
solopreneur-starter/
├─ apps/
│  ├─ api/                  # Hono on @hono/node-server
│  │  ├─ src/index.ts       # /health + /api/hello, CORS
│  │  ├─ test/api.test.ts   # vitest: hits endpoints
│  │  ├─ package.json
│  │  └─ tsconfig.json
│  └─ web/                  # Angular SPA (ng new, standalone)
│     ├─ src/...            # fetches /api/hello, renders it
│     ├─ e2e/               # Playwright smoke test
│     └─ package.json
├─ .github/workflows/ci.yml
├─ render.yaml
├─ package.json             # root, private, packageManager: pnpm
├─ pnpm-workspace.yaml      # packages: apps/*
├─ tsconfig.base.json
├─ .nvmrc                   # 22
├─ .gitignore
└─ README.md
```

## Components

### apps/api (Hono)
- `GET /health` → `200 {"status":"ok"}` — Render health check target.
- `GET /api/hello` → `{"message":"..."}` — demo endpoint the web app calls.
- CORS enabled for the web origin.
- Listens on `process.env.PORT` (Render-provided) || 3000.
- Scripts: `dev` (tsx watch), `build` (tsc → dist), `start` (node dist/index.js),
  `test` (vitest), `lint`.

### apps/web (Angular)
- Generated with `ng new` (latest, standalone components, routing minimal).
- On load, fetches `/api/hello` from the API and renders the message — proves
  the cross-service wiring works end to end.
- API base URL via Angular environment files: `http://localhost:3000` in dev;
  prod value set for the deployed API. (Exact env-injection mechanism finalized
  in the implementation plan.)
- Build output: `apps/web/dist/web/browser`.
- Scripts: `dev` (ng serve), `build` (ng build), `test` (unit), `test:e2e`
  (Playwright), `lint`.

## Deploy flow

```
push main ─> [ci]    pnpm install → lint → typecheck → build api+web
                     → vitest (api) → Playwright (web)
                │ pass  (deploy job is `if: github.ref == refs/heads/main`)
                ▼
            [deploy]  using global RENDER_API_KEY:
                      1. GET /v1/services — filter where service.repo == this repo URL
                      2. POST /v1/services/{id}/deploys for each match
                      3. poll GET /v1/services/{id}/deploys/{deployId}
                         until status live → green, or build_failed → red
```

### render.yaml (shape)

```yaml
services:
  - type: web
    name: hono-api
    runtime: node
    plan: free
    buildCommand: corepack enable && pnpm install --frozen-lockfile && pnpm --filter api build
    startCommand: pnpm --filter api start
    healthCheckPath: /health
    autoDeploy: false           # GitHub Actions owns deploy timing, not Render's watcher
    envVars:
      - key: NODE_VERSION
        value: "22"

  - type: web
    name: angular-web
    runtime: static
    buildCommand: corepack enable && pnpm install --frozen-lockfile && pnpm --filter web build
    staticPublishPath: apps/web/dist/web/browser
    autoDeploy: false
    envVars:
      - key: NODE_VERSION
        value: "22"
    routes:
      - type: rewrite
        source: /*
        destination: /index.html
```

`autoDeploy: false` is deliberate — otherwise Render's own repo watcher would
deploy on push and bypass the CI gate. The GitHub Action's API call becomes the
single deploy trigger.

## Account setup

One-time (covers every repo):
- **Install the Render GitHub App** on the `kouji-dev` account with access to all
  repos. Required because repos are private — a single repo-access consent that
  covers every current and future repo.

Per repo (private repos on GitHub Free can't read org secrets):
- **Set the repo secret** `RENDER_API_KEY`:
  `gh secret set RENDER_API_KEY --repo kouji-dev/solopreneur-starter --body "$RENDER_API_KEY"`

> **Why per-repo, not org-wide:** GitHub organization secrets are only readable
> by **public** repos on the Free plan; in a private repo on a free org,
> `secrets.RENDER_API_KEY` resolves empty. Keeping repos private + free means the
> secret lives at the repo level. (GitHub Team would unlock org secrets for
> private repos; not worth it for this.)

## Secrets / config

- **GitHub:** per-repo secret `RENDER_API_KEY` (same name in every repo, so the
  workflow is identical). Service IDs are discovered at runtime — never stored.
- **Render:** `render.yaml` is the single source of truth for both services. The
  web app's API base URL is wired from the api service's host via a
  `fromService` reference in `render.yaml` — no manual value.

## Testing (E2E after feature)

- **api:** vitest spins the app, asserts `/health` and `/api/hello` responses.
- **web:** Playwright loads the SPA, asserts the hello message (from the API)
  renders. CI runs both before the deploy job.

## Per-repo reuse flow (the payoff)

Assumes the one-time account setup above is already done.

1. Create repo from this template. The Render GitHub App already has access
   (all-repos grant). Set the repo secret once:
   `gh secret set RENDER_API_KEY --repo <owner>/<repo> --body "$RENDER_API_KEY"`.
2. In Render: **New → Blueprint → pick the repo** (~3 clicks, once). Render reads
   `render.yaml` and creates both services, linked to the repo URL.
3. Push to main → CI → green → deploy job auto-discovers the repo's services by
   URL → triggers deploys + polls until live.

## Out of scope (YAGNI)

- Shared `packages/` (add when code is actually shared).
- Angular SSR.
- Database / auth / env-specific secrets beyond the API key.
- Preview/staging environments.
