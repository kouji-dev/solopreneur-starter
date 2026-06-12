#!/usr/bin/env bash
set -euo pipefail

# Triggers a Render deploy for every service in THIS repo, then waits for each
# to go live. Services are discovered by matching the repo URL, so no per-repo
# service IDs are stored — only the RENDER_API_KEY secret is needed.

: "${RENDER_API_KEY:?RENDER_API_KEY is required}"
: "${GITHUB_REPOSITORY:?GITHUB_REPOSITORY is required}"

API="https://api.render.com/v1"
AUTH="Authorization: Bearer ${RENDER_API_KEY}"
REPO="https://github.com/${GITHUB_REPOSITORY}"

echo "Finding Render services for ${REPO}"
ids=$(curl -fsS -H "$AUTH" "$API/services?limit=100" \
  | jq -r --arg r "$REPO" '.[].service | select(.repo == $r) | .id')

if [ -z "$ids" ]; then
  echo "ERROR: no Render services linked to ${REPO}."
  echo "Connect the Blueprint once in Render (New -> Blueprint -> pick this repo)."
  exit 1
fi

fail=0
for id in $ids; do
  echo "Triggering deploy for service $id"
  deploy_id=$(curl -fsS -X POST -H "$AUTH" -H "Content-Type: application/json" \
    "$API/services/$id/deploys" -d '{}' | jq -r '.id')
  echo "  deploy: $deploy_id — polling…"

  while true; do
    status=$(curl -fsS -H "$AUTH" "$API/services/$id/deploys/$deploy_id" | jq -r '.status')
    case "$status" in
      live)
        echo "  OK   $id is live"; break;;
      build_failed|update_failed|pre_deploy_failed|canceled|deactivated)
        echo "  FAIL $id -> $status"; fail=1; break;;
      *)
        echo "  ...  $status"; sleep 10;;
    esac
  done
done

exit $fail
