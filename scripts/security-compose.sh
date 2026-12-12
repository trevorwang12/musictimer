#!/usr/bin/env bash
set -euo pipefail
root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
IFS= read -r release < "$root/.env.security-release"
case "$release" in
  TWM_IMAGE=sha256:*) ;;
  *) printf 'Expected an immutable local image ID in .env.security-release\n' >&2; exit 2 ;;
esac
digest=${release#TWM_IMAGE=sha256:}
case "$digest" in
  *[!0-9a-f]*) printf 'Invalid image digest\n' >&2; exit 2 ;;
esac
[ "${#digest}" -eq 64 ] || { printf 'Invalid image digest length\n' >&2; exit 2; }
docker image inspect "sha256:$digest" >/dev/null
project=timerwithmusic-secure
files=(-f "$root/compose.security.yml")
compose() {
  env -u TWM_IMAGE docker compose --env-file "$root/.env.security-release" -p "$project" "${files[@]}" "$@"
}
case "${1:-status}" in
  status) compose ps --all ;;
  validate) compose config --quiet ;;
  start|validate-public)
    files+=(-f "$root/compose.public.yml")
    compose config --quiet
    if [ "$1" = start ]; then
      compose up -d --wait --wait-timeout 60
      bash "$root/scripts/ensure-proxy-network.sh"
    fi
    ;;
  pause) compose up -d --scale app=0 ;;
  verify)
    project=timerwithmusic-secure-verify
    trap 'compose up -d --scale app=0 >/dev/null' EXIT
    compose up -d --scale app=1 --wait --wait-timeout 60
    compose exec -T app node --input-type=module < "$root/scripts/verify-isolation.mjs"
    before=$(compose ps -q app)
    compose up -d --scale app=1 --force-recreate --wait --wait-timeout 60
    after=$(compose ps -q app)
    [ "$before" != "$after" ]
    compose exec -T app node --input-type=module < "$root/scripts/verify-isolation.mjs"
    ;;
  *) printf 'Usage: bash scripts/security-compose.sh [status|validate|validate-public|start|pause|verify]\n' >&2; exit 2 ;;
esac
