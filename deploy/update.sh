#!/bin/sh
# Pulls the newest site image and restarts the container if it changed. Run by site-update.timer.
set -eu
cd "$(dirname "$0")"
docker compose pull --quiet site
docker compose up -d --remove-orphans
docker image prune -f >/dev/null
