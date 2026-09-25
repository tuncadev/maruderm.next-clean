#!/usr/bin/env bash

set -euo pipefail

readonly ACTION="${1:-}"
readonly RELEASE_SHA="${2:-}"
readonly APP_ROOT="/home/citymody/maruderm.com.ua"
readonly WEB_ROOT="$APP_ROOT/www"
readonly RELEASES_ROOT="$APP_ROOT/next-releases"
readonly SHARED_ROOT="$APP_ROOT/shared"
readonly INCOMING_ROOT="$APP_ROOT/deploy-incoming"
readonly STATE_ROOT="$APP_ROOT/deploy-state"
readonly RELEASE_ROOT="$RELEASES_ROOT/$RELEASE_SHA"
readonly CURRENT_LINK="$WEB_ROOT/current"
readonly PREVIOUS_STATE="$STATE_ROOT/$RELEASE_SHA.previous"

validate_sha() {
  if [[ ! "$RELEASE_SHA" =~ ^[0-9a-f]{40}$ ]]; then
    echo "Invalid release SHA." >&2
    exit 2
  fi
}

install_launcher() {
  if [[ ! -f "$WEB_ROOT/server.js" || ! -f "$WEB_ROOT/.maruderm-launcher" ]]; then
    install -d -m 750 "$APP_ROOT/launcher-backups"
    if [[ -f "$WEB_ROOT/server.js" ]]; then
      cp -p "$WEB_ROOT/server.js" "$APP_ROOT/launcher-backups/server.js.before-git-deploy"
    fi
    if [[ -f "$WEB_ROOT/package.json" ]]; then
      cp -p "$WEB_ROOT/package.json" "$APP_ROOT/launcher-backups/package.json.before-git-deploy"
    fi

    cat > "$WEB_ROOT/server.js" <<'JS'
const fs = require("node:fs");
const path = require("node:path");

const releaseRoot = fs.realpathSync(path.join(__dirname, "current"));
process.chdir(releaseRoot);
require(path.join(releaseRoot, "server.js"));
JS

    cat > "$WEB_ROOT/package.json" <<'JSON'
{
  "name": "maruderm-production-launcher",
  "private": true,
  "scripts": {
    "start": "node --max-old-space-size=768 server.js"
  }
}
JSON
    touch "$WEB_ROOT/.maruderm-launcher"
  fi
}

bootstrap_current_release() {
  local baseline_root="$RELEASES_ROOT/baseline-$RELEASE_SHA"

  install -d -m 750 "$RELEASES_ROOT" "$SHARED_ROOT" "$STATE_ROOT"
  [[ ! -e "$CURRENT_LINK" ]]
  [[ -f "$WEB_ROOT/server.js" ]]
  [[ -f "$WEB_ROOT/package.json" ]]
  [[ -d "$WEB_ROOT/.next" ]]
  [[ -d "$WEB_ROOT/node_modules" ]]
  [[ -d "$WEB_ROOT/public" ]]

  if [[ ! -d "$baseline_root" ]]; then
    mkdir -m 750 "$baseline_root"
    cp -a "$WEB_ROOT/server.js" "$WEB_ROOT/package.json" "$WEB_ROOT/.next" \
      "$WEB_ROOT/node_modules" "$WEB_ROOT/public" "$baseline_root/"
  fi

  if [[ ! -f "$SHARED_ROOT/.env.production" ]]; then
    install -m 600 "$WEB_ROOT/.env.production" "$SHARED_ROOT/.env.production"
  fi
  ln -sfn ../../shared/.env.production "$baseline_root/.env.production"

  install_launcher
  ln -s "../next-releases/baseline-$RELEASE_SHA" "$CURRENT_LINK"
}

activate_release() {
  local archive="$INCOMING_ROOT/$RELEASE_SHA.tar.gz"
  local checksum="$INCOMING_ROOT/$RELEASE_SHA.sha256"
  local previous_target=""

  install -d -m 750 "$RELEASES_ROOT" "$SHARED_ROOT" "$INCOMING_ROOT" "$STATE_ROOT"
  [[ -f "$archive" && -f "$checksum" ]]

  (cd "$INCOMING_ROOT" && sha256sum --check "$RELEASE_SHA.sha256")

  if [[ ! -d "$RELEASE_ROOT" ]]; then
    mkdir -m 750 "$RELEASE_ROOT"
    tar -xzf "$archive" -C "$RELEASE_ROOT"
  fi

  [[ -f "$RELEASE_ROOT/server.js" ]]
  [[ -f "$RELEASE_ROOT/package.json" ]]
  [[ -d "$RELEASE_ROOT/.next/static" ]]
  [[ -d "$RELEASE_ROOT/public" ]]

  if [[ ! -f "$SHARED_ROOT/.env.production" ]]; then
    install -m 600 "$WEB_ROOT/.env.production" "$SHARED_ROOT/.env.production"
  fi
  ln -sfn ../../shared/.env.production "$RELEASE_ROOT/.env.production"

  install_launcher

  if [[ -L "$CURRENT_LINK" ]]; then
    previous_target="$(readlink "$CURRENT_LINK")"
  fi
  printf '%s\n' "$previous_target" > "$PREVIOUS_STATE"

  ln -s "../next-releases/$RELEASE_SHA" "$WEB_ROOT/current.next"
  mv -Tf "$WEB_ROOT/current.next" "$CURRENT_LINK"
}

rollback_release() {
  local previous_target

  [[ -f "$PREVIOUS_STATE" ]]
  previous_target="$(cat "$PREVIOUS_STATE")"
  [[ -n "$previous_target" ]]
  [[ -d "$WEB_ROOT/$previous_target" ]]

  ln -s "$previous_target" "$WEB_ROOT/current.rollback"
  mv -Tf "$WEB_ROOT/current.rollback" "$CURRENT_LINK"
}

prune_releases() {
  local current_target current_name previous_target previous_name name path archive
  local -a releases
  local -A keep=()

  [[ -L "$CURRENT_LINK" ]]
  current_target="$(readlink "$CURRENT_LINK")"
  [[ "$current_target" == "../next-releases/$RELEASE_SHA" ]]
  current_name="$RELEASE_SHA"
  [[ -d "$RELEASES_ROOT/$current_name" ]]

  # The previous release is needed by the automatic rollback path.
  [[ -f "$PREVIOUS_STATE" ]]
  previous_target="$(cat "$PREVIOUS_STATE")"
  [[ "$previous_target" =~ ^\.\./next-releases/([0-9a-f]{40}|baseline-[0-9a-f]{40}|[0-9]{8}T[0-9]{6}Z)$ ]]
  previous_name="${previous_target##*/}"
  [[ -d "$RELEASES_ROOT/$previous_name" ]]

  keep["$current_name"]=1
  keep["$previous_name"]=1
  mapfile -t releases <<< "$(find "$RELEASES_ROOT" -mindepth 1 -maxdepth 1 -type d \
    -printf '%T@ %f\n' | sort -nr | cut -d ' ' -f 2-)"

  # Keep one more recent release as a second rollback option.
  for name in "${releases[@]}"; do
    [[ "$name" =~ ^([0-9a-f]{40}|baseline-[0-9a-f]{40}|[0-9]{8}T[0-9]{6}Z)$ ]] || continue
    if (( ${#keep[@]} >= 3 )); then
      break
    fi
    keep["$name"]=1
  done

  for name in "${releases[@]}"; do
    [[ "$name" =~ ^([0-9a-f]{40}|baseline-[0-9a-f]{40}|[0-9]{8}T[0-9]{6}Z)$ ]] || continue
    [[ -n "${keep[$name]:-}" ]] && continue
    path="$RELEASES_ROOT/$name"
    [[ -d "$path" && ! -L "$path" ]]
    rm -r -- "$path"
    rm -f -- "$STATE_ROOT/$name.previous"
  done

  for archive in "$INCOMING_ROOT"/*.tar.gz; do
    [[ -f "$archive" && ! -L "$archive" ]] || continue
    name="${archive##*/}"
    name="${name%.tar.gz}"
    [[ "$name" =~ ^[0-9a-f]{40}$ ]] || continue
    [[ -n "${keep[$name]:-}" ]] && continue
    rm -f -- "$archive" "$INCOMING_ROOT/$name.sha256"
  done
}

validate_sha

case "$ACTION" in
  bootstrap)
    bootstrap_current_release
    ;;
  activate)
    activate_release
    ;;
  rollback)
    rollback_release
    ;;
  prune)
    prune_releases
    ;;
  *)
    echo "Usage: $0 {bootstrap|activate|rollback|prune} <40-character-sha>" >&2
    exit 2
    ;;
esac
