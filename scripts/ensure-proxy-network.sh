#!/usr/bin/env bash
set -euo pipefail
network=timerwithmusic-secure_isolated
proxy=dokploy-traefik
if ! docker network inspect "$network" >/dev/null 2>&1; then exit 0; fi
[ "$(docker network inspect "$network" --format '{{.Internal}}')" = true ]
if ! docker inspect "$proxy" >/dev/null 2>&1; then exit 0; fi
linked=$(docker inspect "$proxy" --format '{{with index .NetworkSettings.Networks "timerwithmusic-secure_isolated"}}{{.NetworkID}}{{end}}')
if [ -z "$linked" ]; then docker network connect --gw-priority=-1 "$network" "$proxy"; fi
